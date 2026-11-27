import { ProjenCdkConstructLibrary } from '@gammarers/projen-projects';
const project = new ProjenCdkConstructLibrary({
  cdkVersion: '2.272.0',
  name: 'cloudfront-oac-origin-binder',
  repositoryUrl: 'https://github.com/gammarers-aws-cdk-constructs/cloudfront-oac-origin-binder.git',
  devDeps: [
    // my-projen-projects
    '@gammarers/projen-projects@^0.8.0',
  ],
});
project.synth();