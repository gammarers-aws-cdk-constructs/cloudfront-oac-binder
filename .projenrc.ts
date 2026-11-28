import { ProjenCdkConstructLibrary } from '@gammarers/projen-projects';
const project = new ProjenCdkConstructLibrary({
  cdkVersion: '2.272.0',
  name: 'cloudfront-oac-binder',
  description: 'CloudFront origins for a Lambda Function URL or an S3 bucket that attach Origin Access Control and leave the invoke permission and bucket policy to the caller.',
  repositoryUrl: 'https://github.com/gammarers-aws-cdk-constructs/cloudfront-oac-binder.git',
  devDeps: [
    // my-projen-projects
    '@gammarers/projen-projects@^0.8.0',
    's3-secure-bucket@^0.9.0',
  ],
});
project.synth();