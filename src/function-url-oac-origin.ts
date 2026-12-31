import { Fn, Token, type Duration, type IResolvable } from 'aws-cdk-lib';
import {
  CfnOriginAccessControl,
  OriginAccessControlOriginType,
  OriginBase,
  OriginProtocolPolicy,
  OriginSslPolicy,
  type CfnDistribution,
  type IOrigin,
  type IOriginAccessControl,
} from 'aws-cdk-lib/aws-cloudfront';

const HTTPS_PREFIX = 'https://';

/**
 * One header CloudFront adds when it calls the origin.
 */
export interface FunctionURLOacOriginCustomHeader {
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
  customHeaders: readonly FunctionURLOacOriginCustomHeader[],
): Record<string, string> => {
  return Object.fromEntries(customHeaders.map((header) => [header.headerName, header.headerValue]));
};

/**
 * Reject a resolved Function URL that is not https or has no host name.
 * Tokens stay unresolved so CloudFormation can supply the URL later.
 */
const ensureFunctionURL = (functionURL: string): void => {
  if (Token.isUnresolved(functionURL)) {
    return;
  }

  const host = functionURL.startsWith(HTTPS_PREFIX)
    ? functionURL.slice(HTTPS_PREFIX.length).split('/')[0]
    : '';

  if (host.length > 0) {
    return;
  }

  throw new Error('functionURL must be an https URL that includes a host name');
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
 * Reject a same-app origin access control whose origin type is known and is not a Function URL.
 * Skip the check when the type cannot be read.
 */
const ensureFunctionURLOriginAccessControl = (originAccessControl: IOriginAccessControl): void => {
  const originType = originTypeOf(originAccessControl);

  if (originType === undefined) {
    return;
  }

  if (originType === OriginAccessControlOriginType.LAMBDA) {
    return;
  }

  throw new Error('originAccessControl must be a Lambda Function URL origin access control');
};

/**
 * Function URL origin addressed by its URL string and an origin access control.
 */
export interface FunctionURLOacOriginProps {
  /**
   * Function URL. A token is accepted. A trailing slash is optional.
   */
  readonly functionURL: string;

  /**
   * Origin access control in the same stack as the distribution.
   * Use a Lambda Function URL access control.
   * A same-app control with a different origin type fails at construction.
   * An imported control is not checked, because its origin type is unknown.
   */
  readonly originAccessControl: IOriginAccessControl;

  /**
   * How long CloudFront waits for the Function URL to respond.
   * Omitted values are left out of the template.
   */
  readonly readTimeout?: Duration;

  /**
   * How long CloudFront keeps its connection to the Function URL.
   * Omitted values are left out of the template.
   */
  readonly keepaliveTimeout?: Duration;

  /**
   * Headers CloudFront adds when it calls the Function URL.
   * Omitted values are left out of the template.
   */
  readonly customHeaders?: FunctionURLOacOriginCustomHeader[];

  /**
   * Region where Origin Shield runs. Omitted values are left out of the template.
   */
  readonly originShieldRegion?: string;
}

/**
 * CloudFront origin for a Lambda Function URL in any region.
 *
 * `bind` returns only the origin property. Invoke permission stays in the
 * function's stack. The class is an {@link IOrigin}, so a distribution behavior
 * or an origin group can take it.
 */
export class FunctionURLOacOrigin extends OriginBase implements IOrigin {
  private readonly readTimeout: Duration | undefined;
  private readonly keepaliveTimeout: Duration | undefined;

  /**
   * @param props Function URL and the origin access control in the distribution stack.
   * @throws Error when a resolved `functionURL` is not an https URL with a host name.
   * @throws Error when a same-app `originAccessControl` is not a Lambda Function URL origin access control.
   */
  constructor(props: FunctionURLOacOriginProps) {
    ensureFunctionURL(props.functionURL);
    ensureFunctionURLOriginAccessControl(props.originAccessControl);

    // `https://host/path` splits into `https:`, ``, and `host`.
    const domainName = Fn.select(2, Fn.split('/', props.functionURL));

    super(domainName, {
      originAccessControlId: props.originAccessControl.originAccessControlId,
      ...(props.customHeaders !== undefined ? { customHeaders: customHeaderMap(props.customHeaders) } : {}),
      ...(props.originShieldRegion !== undefined ? { originShieldRegion: props.originShieldRegion } : {}),
    });

    this.readTimeout = props.readTimeout;
    this.keepaliveTimeout = props.keepaliveTimeout;
  }

  /**
   * HTTPS-only origin with TLS 1.2. Timeouts are included only when set.
   */
  protected renderCustomOriginConfig(): CfnDistribution.CustomOriginConfigProperty {
    // OAC signs the Lambda hostname, so CloudFront must use HTTPS and TLS 1.2.
    return {
      originProtocolPolicy: OriginProtocolPolicy.HTTPS_ONLY,
      originSslProtocols: [OriginSslPolicy.TLS_V1_2],
      ...(this.readTimeout !== undefined ? { originReadTimeout: this.readTimeout.toSeconds() } : {}),
      ...(this.keepaliveTimeout !== undefined ? { originKeepaliveTimeout: this.keepaliveTimeout.toSeconds() } : {}),
    };
  }
}
