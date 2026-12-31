import { Token, type IResolvable } from 'aws-cdk-lib';
import {
  CfnOriginAccessControl,
  type IOriginAccessControl,
} from 'aws-cdk-lib/aws-cloudfront';

/**
 * Read the origin type of an origin access control created in this app.
 * Imported controls have no CloudFormation resource, so the type stays unknown.
 */
const originTypeOf = (originAccessControl: IOriginAccessControl): string | undefined => {
  const child = originAccessControl.node.defaultChild;

  if (!CfnOriginAccessControl.isCfnOriginAccessControl(child)) {
    return undefined;
  }

  const config = child.originAccessControlConfig;

  if (!isOriginAccessControlConfig(config)) {
    return undefined;
  }

  if (Token.isUnresolved(config.originAccessControlOriginType)) {
    return undefined;
  }

  return config.originAccessControlOriginType;
};

const isOriginAccessControlConfig = (
  config: IResolvable | CfnOriginAccessControl.OriginAccessControlConfigProperty,
): config is CfnOriginAccessControl.OriginAccessControlConfigProperty => {
  return !Token.isUnresolved(config);
};

/**
 * Reject a same-app origin access control whose origin type is known and does not match.
 * Skip the check when the type cannot be read.
 */
export const ensureMatchingOriginAccessControl = (
  originAccessControl: IOriginAccessControl,
  expectedOriginType: string,
  message: string,
): void => {
  const originType = originTypeOf(originAccessControl);

  if (originType === undefined) {
    return;
  }

  if (originType === expectedOriginType) {
    return;
  }

  throw new Error(message);
};
