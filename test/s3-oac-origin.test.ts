import { App, CfnParameter, Lazy, Resource, Stack } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import {
  CfnCloudFrontOriginAccessIdentity,
  CfnOriginAccessControl,
  Distribution,
  FunctionUrlOriginAccessControl,
  MediaPackageV2OriginAccessControl,
  S3OriginAccessControl,
  type IOriginAccessControl,
  type OriginAccessControlReference,
} from 'aws-cdk-lib/aws-cloudfront';
import { S3OacOrigin, type S3OacOriginCustomHeader } from '../src';

const BUCKET_DOMAIN = 'example.s3.ap-northeast-1.amazonaws.com';

const synthesize = (bucketRegionalDomainName: string, props: {
  originPath?: string;
  customHeaders?: S3OacOriginCustomHeader[];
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
      customHeaders: [{ headerName: 'X-Origin', headerValue: 'file-transfer' }],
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
        customHeaders: [{ headerName: 'X-Origin', headerValue: 'file-transfer' }],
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

  test.each([
    {
      name: 'a Function URL origin access control',
      create: (stack: Stack): IOriginAccessControl => new FunctionUrlOriginAccessControl(stack, 'OriginAccessControl'),
    },
    {
      name: 'a MediaPackage V2 origin access control',
      create: (stack: Stack): IOriginAccessControl => new MediaPackageV2OriginAccessControl(stack, 'OriginAccessControl'),
    },
    {
      name: 'a wrapped Lambda Cfn origin access control',
      create: (stack: Stack): IOriginAccessControl => new WrappedCfnOriginAccessControl(stack, 'OriginAccessControl', 'lambda'),
    },
  ])('rejects $name', ({ create }) => {
    const app = new App();
    const stack = new Stack(app, 'Edge');

    expect(() => new S3OacOrigin({
      bucketRegionalDomainName: BUCKET_DOMAIN,
      originAccessControl: create(stack),
    })).toThrow('originAccessControl must be an S3 origin access control');
  });

  test.each([
    {
      name: 'an imported origin access control',
      create: (stack: Stack): IOriginAccessControl => FunctionUrlOriginAccessControl.fromOriginAccessControlId(stack, 'OriginAccessControl', 'imported-oac'),
    },
    {
      name: 'a wrapped S3 Cfn origin access control',
      create: (stack: Stack): IOriginAccessControl => new WrappedCfnOriginAccessControl(stack, 'OriginAccessControl', 's3'),
    },
    {
      name: 'a wrapped Cfn origin access control whose type is a token',
      create: (stack: Stack): IOriginAccessControl => new WrappedCfnOriginAccessControl(
        stack,
        'OriginAccessControl',
        new CfnParameter(stack, 'OriginType', { type: 'String' }).valueAsString,
      ),
    },
    {
      name: 'a wrapped Cfn origin access control whose config is a token',
      create: (stack: Stack): IOriginAccessControl => new TokenConfigOriginAccessControl(stack, 'OriginAccessControl'),
    },
    {
      name: 'an origin access control whose default child is not a Cfn origin access control',
      create: (stack: Stack): IOriginAccessControl => new OpaqueOriginAccessControl(stack, 'OriginAccessControl'),
    },
  ])('accepts $name', ({ create }) => {
    const app = new App();
    const stack = new Stack(app, 'Edge');

    expect(() => new S3OacOrigin({
      bucketRegionalDomainName: BUCKET_DOMAIN,
      originAccessControl: create(stack),
    })).not.toThrow();
  });
});

class WrappedCfnOriginAccessControl extends Resource implements IOriginAccessControl {
  public readonly originAccessControlId: string;

  constructor(scope: Stack, id: string, originAccessControlOriginType: string) {
    super(scope, id);

    const resource = new CfnOriginAccessControl(this, 'Resource', {
      originAccessControlConfig: {
        name: id,
        originAccessControlOriginType,
        signingBehavior: 'always',
        signingProtocol: 'sigv4',
      },
    });

    this.originAccessControlId = resource.attrId;
  }

  public get originAccessControlRef(): OriginAccessControlReference {
    return {
      originAccessControlId: this.originAccessControlId,
    };
  }
}

class TokenConfigOriginAccessControl extends Resource implements IOriginAccessControl {
  public readonly originAccessControlId: string;

  constructor(scope: Stack, id: string) {
    super(scope, id);

    const resource = new CfnOriginAccessControl(this, 'Resource', {
      originAccessControlConfig: {
        name: id,
        originAccessControlOriginType: 'lambda',
        signingBehavior: 'always',
        signingProtocol: 'sigv4',
      },
    });
    resource.originAccessControlConfig = Lazy.any({
      produce: () => ({
        name: id,
        originAccessControlOriginType: 'lambda',
        signingBehavior: 'always',
        signingProtocol: 'sigv4',
      }),
    });

    this.originAccessControlId = resource.attrId;
  }

  public get originAccessControlRef(): OriginAccessControlReference {
    return {
      originAccessControlId: this.originAccessControlId,
    };
  }
}

class OpaqueOriginAccessControl extends Resource implements IOriginAccessControl {
  public readonly originAccessControlId = 'opaque-oac';

  constructor(scope: Stack, id: string) {
    super(scope, id);
    new CfnCloudFrontOriginAccessIdentity(this, 'Identity', {
      cloudFrontOriginAccessIdentityConfig: {
        comment: 'opaque',
      },
    });
  }

  public get originAccessControlRef(): OriginAccessControlReference {
    return {
      originAccessControlId: this.originAccessControlId,
    };
  }
}
