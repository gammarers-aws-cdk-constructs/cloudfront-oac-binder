import { App, ReferenceStrength, Stack } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { Distribution, FunctionUrlOriginAccessControl, S3OriginAccessControl } from 'aws-cdk-lib/aws-cloudfront';
import { Code, Function, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Bucket } from 'aws-cdk-lib/aws-s3';
import { FunctionUrlOacOrigin, S3OacOrigin } from '../src';

const ACCOUNT = '123456789012';

const containsGetStackOutput = (value: unknown): boolean => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  if (Array.isArray(value)) {
    return value.some(containsGetStackOutput);
  }

  const record = value as Record<string, unknown>;

  if ('Fn::GetStackOutput' in record) {
    return true;
  }

  return Object.values(record).some(containsGetStackOutput);
};

describe('cross region origins', () => {
  test('synthesizes a us-east-1 distribution against Tokyo origins', () => {
    const app = new App({
      context: {
        '@aws-cdk/core:defaultCrossStackReferences': ReferenceStrength.WEAK,
      },
    });
    const originStack = new Stack(app, 'Origin', {
      env: { account: ACCOUNT, region: 'ap-northeast-1' },
    });
    const edgeStack = new Stack(app, 'Edge', {
      env: { account: ACCOUNT, region: 'us-east-1' },
    });
    const handler = new Function(originStack, 'Handler', {
      runtime: Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: Code.fromInline('exports.handler = async () => ({ statusCode: 200 });'),
    });
    const functionUrl = handler.addFunctionUrl();
    const bucket = new Bucket(originStack, 'Bucket');

    new Distribution(edgeStack, 'Distribution', {
      defaultBehavior: {
        origin: new S3OacOrigin({
          bucketRegionalDomainName: Stack.consumeReference(bucket.bucketRegionalDomainName, ReferenceStrength.WEAK),
          originAccessControl: new S3OriginAccessControl(edgeStack, 'S3OriginAccessControl'),
        }),
      },
      additionalBehaviors: {
        '/api/*': {
          origin: new FunctionUrlOacOrigin({
            functionUrl: Stack.consumeReference(functionUrl.url, ReferenceStrength.WEAK),
            originAccessControl: new FunctionUrlOriginAccessControl(edgeStack, 'FunctionUrlOriginAccessControl'),
          }),
        },
      },
    });

    const assembly = app.synth();
    const edgeTemplate = Template.fromStack(edgeStack);
    const origins = edgeTemplate.findResources('AWS::CloudFront::Distribution');
    const distribution = Object.values(origins)[0];
    // findResources types the resource body as any. Narrow it to the origins under test.
    const originList = (distribution.Properties as {
      DistributionConfig: {
        Origins: Array<Record<string, unknown>>;
      };
    }).DistributionConfig.Origins;

    expect(assembly.stacks.map((stack) => stack.stackName).sort()).toEqual(['Edge', 'Origin']);
    expect(originList).toHaveLength(2);
    expect(originList.every((origin) => containsGetStackOutput(origin.DomainName))).toBe(true);
    edgeTemplate.resourceCountIs('AWS::Lambda::Permission', 0);
    edgeTemplate.resourceCountIs('AWS::S3::BucketPolicy', 0);
  });
});
