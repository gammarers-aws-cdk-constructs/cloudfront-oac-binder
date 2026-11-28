import { App, CfnParameter, Stack } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { Distribution, S3OriginAccessControl } from 'aws-cdk-lib/aws-cloudfront';
import { S3OacOrigin } from '../src';

const BUCKET_DOMAIN = 'example.s3.ap-northeast-1.amazonaws.com';

const synthesize = (bucketRegionalDomainName: string, props: {
  originPath?: string;
  customHeaders?: Record<string, string>;
  originShieldRegion?: string;
} = {}): Template => {
  const app = new App();
  const stack = new Stack(app, 'Edge');
  const originAccessControl = new S3OriginAccessControl(stack, 'OriginAccessControl');

  new Distribution(stack, 'Distribution', {
    defaultBehavior: {
      origin: new S3OacOrigin({
        bucketRegionalDomainName,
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

const accessControlId = (template: Template) => ({
  'Fn::GetAtt': [
    template.getResourceId('AWS::CloudFront::OriginAccessControl'),
    'Id',
  ],
});

describe('s3 origin', () => {
  test('points CloudFront at the bucket domain with an empty access identity', () => {
    const template = synthesize(BUCKET_DOMAIN);

    expect(originOf(template)).toEqual({
      DomainName: BUCKET_DOMAIN,
      Id: expect.any(String),
      OriginAccessControlId: accessControlId(template),
      S3OriginConfig: {
        OriginAccessIdentity: '',
      },
    });
    template.resourceCountIs('AWS::S3::BucketPolicy', 0);
  });

  test.each([
    ['images', '/images'],
    ['/images/', '/images'],
    ['/images', '/images'],
  ])('normalizes origin path %s to %s', (originPath, expected) => {
    const template = synthesize(BUCKET_DOMAIN, { originPath });

    expect(originOf(template)).toEqual({
      DomainName: BUCKET_DOMAIN,
      Id: expect.any(String),
      OriginAccessControlId: accessControlId(template),
      OriginPath: expected,
      S3OriginConfig: {
        OriginAccessIdentity: '',
      },
    });
  });

  test('includes headers and origin shield only when set', () => {
    const template = synthesize(BUCKET_DOMAIN, {
      originPath: 'images',
      customHeaders: { 'X-Origin': 'file-transfer' },
      originShieldRegion: 'ap-northeast-1',
    });

    expect(originOf(template)).toEqual({
      DomainName: BUCKET_DOMAIN,
      Id: expect.any(String),
      OriginAccessControlId: accessControlId(template),
      OriginPath: '/images',
      OriginCustomHeaders: [
        { HeaderName: 'X-Origin', HeaderValue: 'file-transfer' },
      ],
      OriginShield: {
        Enabled: true,
        OriginShieldRegion: 'ap-northeast-1',
      },
      S3OriginConfig: {
        OriginAccessIdentity: '',
      },
    });
    template.resourceCountIs('AWS::S3::BucketPolicy', 0);
  });

  test.each([
    { name: 'defaults', props: {} },
    {
      name: 'path headers and shield',
      props: {
        originPath: 'images',
        customHeaders: { 'X-Origin': 'file-transfer' },
        originShieldRegion: 'ap-northeast-1',
      },
    },
  ])('matches the $name snapshot', ({ props }) => {
    expect(synthesize(BUCKET_DOMAIN, props).toJSON()).toMatchSnapshot();
  });

  test('keeps a token origin path as given', () => {
    const app = new App();
    const stack = new Stack(app, 'Edge');
    const originPath = new CfnParameter(stack, 'OriginPath', { type: 'String' }).valueAsString;
    const originAccessControl = new S3OriginAccessControl(stack, 'OriginAccessControl');

    new Distribution(stack, 'Distribution', {
      defaultBehavior: {
        origin: new S3OacOrigin({
          bucketRegionalDomainName: BUCKET_DOMAIN,
          originAccessControl,
          originPath,
        }),
      },
    });

    const template = Template.fromStack(stack);

    expect(originOf(template).OriginPath).toEqual({ Ref: 'OriginPath' });
    template.resourceCountIs('AWS::S3::BucketPolicy', 0);
  });
});
