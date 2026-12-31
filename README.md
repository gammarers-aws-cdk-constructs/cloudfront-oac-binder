# CloudFront OAC Binder (CDK v2)

[![npm version](https://img.shields.io/npm/v/cloudfront-oac-binder?style=flat-square)](https://www.npmjs.com/package/cloudfront-oac-binder)
[![license](https://img.shields.io/npm/l/cloudfront-oac-binder?style=flat-square)](https://www.npmjs.com/package/cloudfront-oac-binder)
[![Node.js](https://img.shields.io/node/v/cloudfront-oac-binder?style=flat-square)](https://www.npmjs.com/package/cloudfront-oac-binder)
[![build](https://img.shields.io/github/actions/workflow/status/gammarers-aws-cdk-constructs/cloudfront-oac-binder/build.yml?label=build&style=flat-square)](https://github.com/gammarers-aws-cdk-constructs/cloudfront-oac-binder/actions/workflows/build.yml)

[![View on Construct Hub](https://constructs.dev/badge?package=cloudfront-oac-binder)](https://constructs.dev/packages/cloudfront-oac-binder)

CloudFront origins for a Lambda Function URL or an S3 bucket in another region. They attach Origin Access Control and leave the invoke permission and the bucket policy to the stack that owns the function or the bucket.

## Features

- Address a Lambda Function URL by its URL string and an origin access control, without adding `lambda:InvokeFunctionUrl` permission.
- Address an S3 bucket by its regional domain name and an origin access control, without adding a bucket policy.
- Use either origin from a distribution in another region by passing the URL and the domain name as weak references.

## How it works

The distribution stack receives only origin properties. `bind` does not create permissions, bucket policies, or custom resources.

1. Create the function, its Function URL, and the bucket in the origin stack. Set the Function URL auth type to `AWS_IAM`. Create the matching origin access controls in the distribution stack.
2. Pass the Function URL and `bucketRegionalDomainName` through `Stack.consumeReference(..., ReferenceStrength.WEAK)`. The distribution template reads them with `Fn::GetStackOutput`.
3. `FunctionUrlOacOrigin` takes the host from the URL. A resolved URL must start with `https://` and include a host name. The origin uses HTTPS only and TLS 1.2. `S3OacOrigin` sets `OriginAccessIdentity` to an empty string and sends the origin access control id.
4. On the behavior that calls the Function URL, set `OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER`. Origin Access Control signs the request with the Function URL host. Forwarding the viewer's Host header makes that signature fail.
5. In the origin stack, grant `cloudfront.amazonaws.com` both `lambda:InvokeFunctionUrl` and `lambda:InvokeFunction`, with `sourceArn` set to the distribution ARN. Append the bucket policy with `S3SecureBucket.addOriginPolicy` for a `CLOUDFRONT_ORIGIN_EXTERNAL_POLICY_BUCKET`. Timeouts, headers, origin path, and Origin Shield are written only when you set them.

Both classes implement `IOrigin`, so a behavior or an origin group can take them.

## Installation

### npm

```bash
npm install cloudfront-oac-binder
```

### yarn

```bash
yarn add cloudfront-oac-binder
```

### pnpm

```bash
pnpm add cloudfront-oac-binder
```

## Usage

### Minimal deployable app

Use two stacks when the function and the bucket are in a different region from the distribution. `CDK_DEFAULT_REGION` is the distribution region. `ORIGIN_REGION` is the function and bucket region.

```typescript
import { App, CfnOutput, CfnParameter, ReferenceStrength, Stack } from 'aws-cdk-lib';
import {
  AllowedMethods,
  CachePolicy,
  Distribution,
  FunctionUrlOriginAccessControl,
  OriginRequestPolicy,
  S3OriginAccessControl,
  ViewerProtocolPolicy,
} from 'aws-cdk-lib/aws-cloudfront';
import { ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import { Code, Function, FunctionUrlAuthType, Runtime } from 'aws-cdk-lib/aws-lambda';
import { BucketPolicy } from 'aws-cdk-lib/aws-s3';
import { FunctionUrlOacOrigin, S3OacOrigin } from 'cloudfront-oac-binder';
import { S3SecureBucket, S3SecureBucketType } from 's3-secure-bucket';

const app = new App({
  context: {
    '@aws-cdk/core:defaultCrossStackReferences': ReferenceStrength.WEAK,
  },
});

const originStack = new Stack(app, 'Origin', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.ORIGIN_REGION,
  },
});
const edgeStack = new Stack(app, 'Edge', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});

const handler = new Function(originStack, 'Handler', {
  runtime: Runtime.NODEJS_22_X,
  handler: 'index.handler',
  code: Code.fromInline('exports.handler = async () => ({ statusCode: 200, body: "ok" });'),
});
const functionUrl = handler.addFunctionUrl({
  authType: FunctionUrlAuthType.AWS_IAM,
});
const originBucket = new S3SecureBucket(originStack, 'OriginBucket', {
  bucketType: S3SecureBucketType.CLOUDFRONT_ORIGIN_EXTERNAL_POLICY_BUCKET,
});

const distribution = new Distribution(edgeStack, 'Distribution', {
  defaultBehavior: {
    origin: new S3OacOrigin({
      bucketRegionalDomainName: Stack.consumeReference(originBucket.bucketRegionalDomainName, ReferenceStrength.WEAK),
      originAccessControl: new S3OriginAccessControl(edgeStack, 'S3OriginAccessControl'),
    }),
    viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
  },
  additionalBehaviors: {
    // OAC signs the Function URL host, so the viewer Host header must not be forwarded.
    // CachingOptimized leaves query strings and cookies out of the cache key, while
    // ALL_VIEWER_EXCEPT_HOST_HEADER still forwards them. A cached API response can
    // then be served to a different viewer. Disable caching for this API path.
    '/api/*': {
      origin: new FunctionUrlOacOrigin({
        functionUrl: Stack.consumeReference(functionUrl.url, ReferenceStrength.WEAK),
        originAccessControl: new FunctionUrlOriginAccessControl(edgeStack, 'FunctionUrlOriginAccessControl'),
      }),
      allowedMethods: AllowedMethods.ALLOW_ALL,
      cachePolicy: CachePolicy.CACHING_DISABLED,
      originRequestPolicy: OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER,
      viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
    },
  },
});

new CfnOutput(edgeStack, 'DistributionArn', {
  value: distribution.distributionArn,
});

// A reference back to the distribution cycles with the weak origin references above.
const distributionArn = new CfnParameter(originStack, 'DistributionArn', {
  type: 'String',
}).valueAsString;

handler.addPermission('AllowCloudFrontInvokeUrl', {
  principal: new ServicePrincipal('cloudfront.amazonaws.com'),
  action: 'lambda:InvokeFunctionUrl',
  sourceArn: distributionArn,
});
handler.addPermission('AllowCloudFrontInvoke', {
  principal: new ServicePrincipal('cloudfront.amazonaws.com'),
  action: 'lambda:InvokeFunction',
  sourceArn: distributionArn,
});

const originPolicy = new BucketPolicy(originStack, 'OriginBucketPolicy', {
  bucket: originBucket,
});
originBucket.addOriginPolicy(originPolicy, distributionArn);

app.synth();
```

Deploy checklist:

1. Install this package and peers (`aws-cdk-lib`, `constructs`) in your CDK app. Install `s3-secure-bucket` for the bucket in this example.
2. Set `CDK_DEFAULT_ACCOUNT`, `CDK_DEFAULT_REGION` to the distribution region, and `ORIGIN_REGION` to the function and bucket region.
3. Deploy `Origin` and pass a temporary distribution ARN of the form `arn:aws:cloudfront::ACCOUNT:distribution/EXAMPLE`. From the CDK app: `npx cdk deploy Origin`.
4. Deploy the distribution: `npx cdk deploy Edge`.
5. Deploy `Origin` again with `DistributionArn` set to the `DistributionArn` output of `Edge`.

## Options

### FunctionUrlOacOrigin

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| `functionUrl` | `string` | Yes | Function URL. A token is accepted. A trailing slash is optional. A resolved value must start with `https://` and include a host name. |
| `originAccessControl` | `cloudfront.IOriginAccessControl` | Yes | Origin access control in the distribution stack. Use a Lambda Function URL access control. A same-app control with a different origin type fails at construction. An imported control is not checked, because its origin type is unknown. |
| `readTimeout` | `Duration` | No | How long CloudFront waits for the Function URL to respond. Omitted values are left out of the template. |
| `keepaliveTimeout` | `Duration` | No | How long CloudFront keeps its connection to the Function URL. Omitted values are left out of the template. |
| `customHeaders` | `FunctionUrlOacOriginCustomHeader[]` | No | Headers CloudFront adds when it calls the Function URL. Omitted values are left out of the template. |
| `originShieldRegion` | `string` | No | Region where Origin Shield runs. Omitted values are left out of the template. |

### S3OacOrigin

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| `bucketRegionalDomainName` | `string` | Yes | Bucket regional domain name (`bucket.bucketRegionalDomainName`). A token is accepted. |
| `originAccessControl` | `cloudfront.IOriginAccessControl` | Yes | Origin access control in the distribution stack. Use an S3 access control. A same-app control with a different origin type fails at construction. An imported control is not checked, because its origin type is unknown. |
| `originPath` | `string` | No | Path CloudFront appends to the bucket domain. A resolved value gains a leading slash and loses a trailing slash. A token is kept as given. Omitted values are left out of the template. |
| `customHeaders` | `S3OacOriginCustomHeader[]` | No | Headers CloudFront adds when it calls the bucket. Omitted values are left out of the template. |
| `originShieldRegion` | `string` | No | Region where Origin Shield runs. Omitted values are left out of the template. |

## API

See [API.md](API.md).

## Requirements

- Node.js >= 20.0.0
- `aws-cdk-lib` ^2.272.0
- `constructs` ^10.5.1

## Notes

- Use a Lambda Function URL origin access control with `FunctionUrlOacOrigin`, and an S3 origin access control with `S3OacOrigin`. A mismatched origin access control created in the same app fails at construction. An origin access control imported with `fromOriginAccessControlId` is not checked, because its type is unknown, and a mismatch fails when CloudFormation deploys the distribution.
- The Function URL auth type must be `AWS_IAM` when the origin access control signs requests.
- Do not pass the distribution object back into the origin stack. CDK rejects the cycle with the weak origin references. Pass the distribution ARN in as a string, and use that string as `sourceArn` and as the argument to `addOriginPolicy`.

## Troubleshooting

- Function URL `POST` and `PUT` requests fail with a signature error unless the viewer sends the SHA-256 of the request body in the `x-amz-content-sha256` header. Lambda does not accept unsigned payloads.
- The default origin access control signing behavior is `always`. CloudFront then overwrites any viewer `Authorization` header with its own signature.
- A `403` from the Function URL or the bucket usually comes from one of these:
  - The behavior forwards the viewer Host header. Use `OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER`.
  - A `POST` or `PUT` request omitted `x-amz-content-sha256`.
  - The origin stack did not grant CloudFront `lambda:InvokeFunctionUrl` and `lambda:InvokeFunction`, or did not attach the bucket policy.
  - The origin access control type does not match the origin. A Lambda Function URL origin needs a Function URL access control, and an S3 origin needs an S3 access control.

## License

This project is licensed under the Apache-2.0 License.
