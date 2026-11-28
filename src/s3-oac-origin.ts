import {
  OriginBase,
  type CfnDistribution,
  type IOrigin,
  type IOriginAccessControl,
} from 'aws-cdk-lib/aws-cloudfront';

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
   * Use an S3 access control. A mismatched origin type fails at deploy time.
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
  readonly customHeaders?: Record<string, string>;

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
   */
  constructor(props: S3OacOriginProps) {
    super(props.bucketRegionalDomainName, {
      originAccessControlId: props.originAccessControl.originAccessControlId,
      ...(props.originPath !== undefined ? { originPath: props.originPath } : {}),
      ...(props.customHeaders !== undefined ? { customHeaders: props.customHeaders } : {}),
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
