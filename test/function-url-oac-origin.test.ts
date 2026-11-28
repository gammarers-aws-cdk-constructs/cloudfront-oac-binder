import { App, CfnParameter, Duration, Stack } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { Distribution, FunctionUrlOriginAccessControl } from 'aws-cdk-lib/aws-cloudfront';
import { FunctionUrlOacOrigin } from '../src';

const FUNCTION_URL = 'https://example.lambda-url.ap-northeast-1.on.aws/';

const synthesize = (functionUrl: string, props: {
  readTimeout?: Duration;
  keepaliveTimeout?: Duration;
  customHeaders?: Record<string, string>;
  originShieldRegion?: string;
} = {}): Template => {
  const app = new App();
  const stack = new Stack(app, 'Edge');
  const originAccessControl = new FunctionUrlOriginAccessControl(stack, 'OriginAccessControl');

  new Distribution(stack, 'Distribution', {
    defaultBehavior: {
      origin: new FunctionUrlOacOrigin({
        functionUrl,
        originAccessControl,
        ...props,
      }),
    },
  });

  return Template.fromStack(stack);
};

// findResources types the resource body as any. Narrow it to the origin under test.
const originOf = (template: Template): Record<string, unknown> => {
  const distributions = template.findResources('AWS::CloudFront::Distribution');
  const distribution = Object.values(distributions)[0];
  const properties = distribution.Properties as {
    DistributionConfig: {
      Origins: Array<Record<string, unknown>>;
    };
  };

  return properties.DistributionConfig.Origins[0];
};

describe('function url origin', () => {
  test.each([
    FUNCTION_URL,
    'https://example.lambda-url.ap-northeast-1.on.aws',
  ])('points CloudFront at %s with origin access control and https only', (functionUrl) => {
    const template = synthesize(functionUrl);
    const origin = originOf(template);

    // A concrete URL is resolved while synthesizing, so the template holds the host.
    expect(origin).toEqual({
      DomainName: 'example.lambda-url.ap-northeast-1.on.aws',
      Id: expect.any(String),
      OriginAccessControlId: {
        'Fn::GetAtt': [
          template.getResourceId('AWS::CloudFront::OriginAccessControl'),
          'Id',
        ],
      },
      CustomOriginConfig: {
        OriginProtocolPolicy: 'https-only',
        OriginSSLProtocols: ['TLSv1.2'],
      },
    });
    template.resourceCountIs('AWS::Lambda::Permission', 0);
  });

  test('includes timeouts, headers, and origin shield only when set', () => {
    const template = synthesize(FUNCTION_URL, {
      readTimeout: Duration.seconds(10),
      keepaliveTimeout: Duration.seconds(6),
      customHeaders: { 'X-Origin': 'file-transfer' },
      originShieldRegion: 'ap-northeast-1',
    });

    expect(originOf(template)).toEqual({
      DomainName: 'example.lambda-url.ap-northeast-1.on.aws',
      Id: expect.any(String),
      OriginAccessControlId: {
        'Fn::GetAtt': [
          template.getResourceId('AWS::CloudFront::OriginAccessControl'),
          'Id',
        ],
      },
      CustomOriginConfig: {
        OriginProtocolPolicy: 'https-only',
        OriginSSLProtocols: ['TLSv1.2'],
        OriginReadTimeout: 10,
        OriginKeepaliveTimeout: 6,
      },
      OriginCustomHeaders: [
        { HeaderName: 'X-Origin', HeaderValue: 'file-transfer' },
      ],
      OriginShield: {
        Enabled: true,
        OriginShieldRegion: 'ap-northeast-1',
      },
    });
    template.resourceCountIs('AWS::Lambda::Permission', 0);
  });

  test.each([
    { name: 'defaults', props: {} },
    {
      name: 'timeouts headers and shield',
      props: {
        readTimeout: Duration.seconds(10),
        keepaliveTimeout: Duration.seconds(6),
        customHeaders: { 'X-Origin': 'file-transfer' },
        originShieldRegion: 'ap-northeast-1',
      },
    },
  ])('matches the $name snapshot', ({ props }) => {
    expect(synthesize(FUNCTION_URL, props).toJSON()).toMatchSnapshot();
  });

  test.each([
    'http://example.lambda-url.ap-northeast-1.on.aws/',
    'https://',
    'https:///',
  ])('rejects resolved function URL %s', (functionUrl) => {
    const app = new App();
    const stack = new Stack(app, 'Edge');
    const originAccessControl = new FunctionUrlOriginAccessControl(stack, 'OriginAccessControl');

    expect(() => new FunctionUrlOacOrigin({
      functionUrl,
      originAccessControl,
    })).toThrow('functionUrl must be an https URL that includes a host name');
  });

  test('accepts a token function URL', () => {
    const app = new App();
    const stack = new Stack(app, 'Edge');
    const functionUrl = new CfnParameter(stack, 'FunctionUrl', { type: 'String' }).valueAsString;
    const originAccessControl = new FunctionUrlOriginAccessControl(stack, 'OriginAccessControl');

    new Distribution(stack, 'Distribution', {
      defaultBehavior: {
        origin: new FunctionUrlOacOrigin({
          functionUrl,
          originAccessControl,
        }),
      },
    });

    const template = Template.fromStack(stack);

    expect(originOf(template).DomainName).toEqual({
      'Fn::Select': [2, { 'Fn::Split': ['/', { Ref: 'FunctionUrl' }] }],
    });
    template.resourceCountIs('AWS::Lambda::Permission', 0);
  });
});
