import { App, ReferenceStrength, Stack } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { Distribution, FunctionUrlOriginAccessControl } from 'aws-cdk-lib/aws-cloudfront';
import { Code, Function, Runtime } from 'aws-cdk-lib/aws-lambda';
import { FunctionURLOacOrigin } from '../src';

const ACCOUNT = '123456789012';

describe('function url origin cross region', () => {
  test('synthesizes a us-east-1 distribution against a Tokyo Function URL', () => {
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
    const functionURL = handler.addFunctionUrl();

    new Distribution(edgeStack, 'Distribution', {
      defaultBehavior: {
        origin: new FunctionURLOacOrigin({
          functionURL: Stack.consumeReference(functionURL.url, ReferenceStrength.WEAK),
          originAccessControl: new FunctionUrlOriginAccessControl(edgeStack, 'FunctionUrlOriginAccessControl'),
        }),
      },
    });

    const assembly = app.synth();
    const edgeTemplate = Template.fromStack(edgeStack);

    expect(assembly.stacks.map((stack) => stack.stackName).sort()).toEqual(['Edge', 'Origin']);
    // The Function URL host is taken from a weak cross-stack reference, so DomainName holds Fn::GetStackOutput.
    edgeTemplate.hasResourceProperties('AWS::CloudFront::Distribution', {
      DistributionConfig: {
        Origins: Match.arrayWith([
          Match.objectLike({
            DomainName: {
              'Fn::Select': [
                2,
                {
                  'Fn::Split': [
                    '/',
                    {
                      'Fn::GetStackOutput': Match.objectLike({
                        StackName: 'Origin',
                        Region: 'ap-northeast-1',
                        OutputName: Match.anyValue(),
                      }),
                    },
                  ],
                },
              ],
            },
            CustomOriginConfig: Match.objectLike({
              OriginProtocolPolicy: 'https-only',
              OriginSSLProtocols: ['TLSv1.2'],
            }),
          }),
        ]),
      },
    });
    edgeTemplate.resourceCountIs('AWS::Lambda::Permission', 0);
  });
});
