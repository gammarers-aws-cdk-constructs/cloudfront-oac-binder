import { Token, type IResolvable } from 'aws-cdk-lib';
import {
  CfnOriginAccessControl,
  OriginAccessControlOriginType,
  OriginBase,
  type CfnDistribution,
  type IOrigin,
  type IOriginAccessControl,
} from 'aws-cdk-lib/aws-cloudfront';

/**
 * One header CloudFront adds when it calls the origin.
 */
export interface S3OacOriginCustomHeader {
  /**
   * Header name.
   */
  readonly headerName: string;

  /**
   * Header value.
   */
  readonly headerValue: string;
}

/**
 * Convert the public header list into the map OriginBase expects.
 */
const customHeaderMap = (
  customHeaders: readonly S3OacOriginCustomHeader[],
): Record<string, string> => {
  return Object.fromEntries(customHeaders.map((header) => [header.headerName, header.headerValue]));
};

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
 * Reject a same-app origin access control whose origin type is known and is not S3.
 * Skip the check when the type cannot be read.
 */
const ensureS3OriginAccessControl = (originAccessControl: IOriginAccessControl): void => {
  const originType = originTypeOf(originAccessControl);

  if (originType === undefined) {
    return;
  }

  if (originType === OriginAccessControlOriginType.S3) {
    return;
  }

  throw new Error('originAccessControl must be an S3 origin access control');
};

/**
 * S3 origin addressed by its regional domain name and an origin access control.
 */
export interface S3OacOriginProps {
  /**
   * Bucket regional domain name (`bucket.bucketRegionalDomainName`). A token is accepted.
   */
  readonly bucketRegionalDomainName: string;

  /**
   * Origin access control in the same stack as the distribution.
   * Use an S3 access control.
   * A same-app control with a different origin type fails at construction.
   * An imported control is not checked, because its origin type is unknown.
   */
  readonly originAccessControl: IOriginAccessControl;

  /**
   * Path CloudFront appends to the bucket domain.
   * A resolved value gains a leading slash and loses a trailing slash. A token is kept as given.
   * Omitted values are left out of the template.
   */
  readonly originPath?: string;

  /**
   * Headers CloudFront adds when it calls the bucket.
   * Omitted values are left out of the template.
   */
  readonly customHeaders?: S3OacOriginCustomHeader[];

  /**
   * Region where Origin Shield runs. Omitted values are left out of the template.
   */
  readonly originShieldRegion?: string;
}

/**
 * CloudFront origin for an S3 bucket in any region.
 *
 * `bind` returns only the origin property. The bucket policy stays in the
 * bucket's stack. The class is an {@link IOrigin}, so a distribution behavior
 * or an origin group can take it.
 */
export class S3OacOrigin extends OriginBase implements IOrigin {
  /**
   * @param props Bucket regional domain name and the origin access control in the distribution stack.
   * @throws Error when a same-app `originAccessControl` is not an S3 origin access control.
   */
  constructor(props: S3OacOriginProps) {
    ensureS3OriginAccessControl(props.originAccessControl);

    super(props.bucketRegionalDomainName, {
      originAccessControlId: props.originAccessControl.originAccessControlId,
      ...(props.originPath !== undefined ? { originPath: props.originPath } : {}),
      ...(props.customHeaders !== undefined ? { customHeaders: customHeaderMap(props.customHeaders) } : {}),
      ...(props.originShieldRegion !== undefined ? { originShieldRegion: props.originShieldRegion } : {}),
    });
  }

  /**
   * S3 origin that uses origin access control. The access identity is empty.
   */
  protected renderS3OriginConfig(): CfnDistribution.S3OriginConfigProperty {
    // CloudFormation still requires OriginAccessIdentity when OAC is used. An empty string selects OAC.
    return {
      originAccessIdentity: '',
    };
  }
}
