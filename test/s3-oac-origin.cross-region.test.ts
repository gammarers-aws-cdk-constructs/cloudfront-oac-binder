import { App, ReferenceStrength, Stack } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { Distribution, S3OriginAccessControl } from 'aws-cdk-lib/aws-cloudfront';
import { Bucket } from 'aws-cdk-lib/aws-s3';
import { S3OacOrigin } from '../src';

const ACCOUNT = '123456789012';

describe('s3 origin cross region', () => {
  test('synthesizes a us-east-1 distribution against a Tokyo bucket', () => {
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
    const bucket = new Bucket(originStack, 'Bucket');

    new Distribution(edgeStack, 'Distribution', {
      defaultBehavior: {
        origin: new S3OacOrigin({
          bucketRegionalDomainName: Stack.consumeReference(bucket.bucketRegionalDomainName, ReferenceStrength.WEAK),
          originAccessControl: new S3OriginAccessControl(edgeStack, 'S3OriginAccessControl'),
        }),
      },
    });

    const assembly = app.synth();
    const edgeTemplate = Template.fromStack(edgeStack);

    expect(assembly.stacks.map((stack) => stack.stackName).sort()).toEqual(['Edge', 'Origin']);
    // The bucket domain is a weak cross-stack reference, so DomainName holds Fn::GetStackOutput.
    edgeTemplate.hasResourceProperties('AWS::CloudFront::Distribution', {
      DistributionConfig: {
        Origins: Match.arrayWith([
          Match.objectLike({
            DomainName: {
              'Fn::GetStackOutput': Match.objectLike({
                StackName: 'Origin',
                Region: 'ap-northeast-1',
                OutputName: Match.anyValue(),
              }),
            },
            S3OriginConfig: {
              OriginAccessIdentity: '',
            },
          }),
        ]),
      },
    });
    edgeTemplate.resourceCountIs('AWS::S3::BucketPolicy', 0);
  });
});
