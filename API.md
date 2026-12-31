# API Reference <a name="API Reference" id="api-reference"></a>


## Structs <a name="Structs" id="Structs"></a>

### FunctionUrlOacOriginCustomHeader <a name="FunctionUrlOacOriginCustomHeader" id="cloudfront-oac-binder.FunctionUrlOacOriginCustomHeader"></a>

One header CloudFront adds when it calls the origin.

#### Initializer <a name="Initializer" id="cloudfront-oac-binder.FunctionUrlOacOriginCustomHeader.Initializer"></a>

```typescript
import { FunctionUrlOacOriginCustomHeader } from 'cloudfront-oac-binder'

const functionUrlOacOriginCustomHeader: FunctionUrlOacOriginCustomHeader = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#cloudfront-oac-binder.FunctionUrlOacOriginCustomHeader.property.headerName">headerName</a></code> | <code>string</code> | Header name. |
| <code><a href="#cloudfront-oac-binder.FunctionUrlOacOriginCustomHeader.property.headerValue">headerValue</a></code> | <code>string</code> | Header value. |

---

##### `headerName`<sup>Required</sup> <a name="headerName" id="cloudfront-oac-binder.FunctionUrlOacOriginCustomHeader.property.headerName"></a>

```typescript
public readonly headerName: string;
```

- *Type:* string

Header name.

---

##### `headerValue`<sup>Required</sup> <a name="headerValue" id="cloudfront-oac-binder.FunctionUrlOacOriginCustomHeader.property.headerValue"></a>

```typescript
public readonly headerValue: string;
```

- *Type:* string

Header value.

---

### FunctionUrlOacOriginProps <a name="FunctionUrlOacOriginProps" id="cloudfront-oac-binder.FunctionUrlOacOriginProps"></a>

Function URL origin addressed by its URL string and an origin access control.

#### Initializer <a name="Initializer" id="cloudfront-oac-binder.FunctionUrlOacOriginProps.Initializer"></a>

```typescript
import { FunctionUrlOacOriginProps } from 'cloudfront-oac-binder'

const functionUrlOacOriginProps: FunctionUrlOacOriginProps = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#cloudfront-oac-binder.FunctionUrlOacOriginProps.property.functionUrl">functionUrl</a></code> | <code>string</code> | Function URL. |
| <code><a href="#cloudfront-oac-binder.FunctionUrlOacOriginProps.property.originAccessControl">originAccessControl</a></code> | <code>aws-cdk-lib.aws_cloudfront.IOriginAccessControl</code> | Origin access control in the same stack as the distribution. |
| <code><a href="#cloudfront-oac-binder.FunctionUrlOacOriginProps.property.customHeaders">customHeaders</a></code> | <code><a href="#cloudfront-oac-binder.FunctionUrlOacOriginCustomHeader">FunctionUrlOacOriginCustomHeader</a>[]</code> | Headers CloudFront adds when it calls the Function URL. |
| <code><a href="#cloudfront-oac-binder.FunctionUrlOacOriginProps.property.keepaliveTimeout">keepaliveTimeout</a></code> | <code>aws-cdk-lib.Duration</code> | How long CloudFront keeps its connection to the Function URL. |
| <code><a href="#cloudfront-oac-binder.FunctionUrlOacOriginProps.property.originShieldRegion">originShieldRegion</a></code> | <code>string</code> | Region where Origin Shield runs. |
| <code><a href="#cloudfront-oac-binder.FunctionUrlOacOriginProps.property.readTimeout">readTimeout</a></code> | <code>aws-cdk-lib.Duration</code> | How long CloudFront waits for the Function URL to respond. |

---

##### `functionUrl`<sup>Required</sup> <a name="functionUrl" id="cloudfront-oac-binder.FunctionUrlOacOriginProps.property.functionUrl"></a>

```typescript
public readonly functionUrl: string;
```

- *Type:* string

Function URL.

A token is accepted. A trailing slash is optional.

---

##### `originAccessControl`<sup>Required</sup> <a name="originAccessControl" id="cloudfront-oac-binder.FunctionUrlOacOriginProps.property.originAccessControl"></a>

```typescript
public readonly originAccessControl: IOriginAccessControl;
```

- *Type:* aws-cdk-lib.aws_cloudfront.IOriginAccessControl

Origin access control in the same stack as the distribution.

Use a Lambda Function URL access control.
A same-app control with a different origin type fails at construction.
An imported control is not checked, because its origin type is unknown.

---

##### `customHeaders`<sup>Optional</sup> <a name="customHeaders" id="cloudfront-oac-binder.FunctionUrlOacOriginProps.property.customHeaders"></a>

```typescript
public readonly customHeaders: FunctionUrlOacOriginCustomHeader[];
```

- *Type:* <a href="#cloudfront-oac-binder.FunctionUrlOacOriginCustomHeader">FunctionUrlOacOriginCustomHeader</a>[]

Headers CloudFront adds when it calls the Function URL.

Omitted values are left out of the template.

---

##### `keepaliveTimeout`<sup>Optional</sup> <a name="keepaliveTimeout" id="cloudfront-oac-binder.FunctionUrlOacOriginProps.property.keepaliveTimeout"></a>

```typescript
public readonly keepaliveTimeout: Duration;
```

- *Type:* aws-cdk-lib.Duration

How long CloudFront keeps its connection to the Function URL.

Omitted values are left out of the template.

---

##### `originShieldRegion`<sup>Optional</sup> <a name="originShieldRegion" id="cloudfront-oac-binder.FunctionUrlOacOriginProps.property.originShieldRegion"></a>

```typescript
public readonly originShieldRegion: string;
```

- *Type:* string

Region where Origin Shield runs.

Omitted values are left out of the template.

---

##### `readTimeout`<sup>Optional</sup> <a name="readTimeout" id="cloudfront-oac-binder.FunctionUrlOacOriginProps.property.readTimeout"></a>

```typescript
public readonly readTimeout: Duration;
```

- *Type:* aws-cdk-lib.Duration

How long CloudFront waits for the Function URL to respond.

Omitted values are left out of the template.

---

### S3OacOriginCustomHeader <a name="S3OacOriginCustomHeader" id="cloudfront-oac-binder.S3OacOriginCustomHeader"></a>

One header CloudFront adds when it calls the origin.

#### Initializer <a name="Initializer" id="cloudfront-oac-binder.S3OacOriginCustomHeader.Initializer"></a>

```typescript
import { S3OacOriginCustomHeader } from 'cloudfront-oac-binder'

const s3OacOriginCustomHeader: S3OacOriginCustomHeader = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#cloudfront-oac-binder.S3OacOriginCustomHeader.property.headerName">headerName</a></code> | <code>string</code> | Header name. |
| <code><a href="#cloudfront-oac-binder.S3OacOriginCustomHeader.property.headerValue">headerValue</a></code> | <code>string</code> | Header value. |

---

##### `headerName`<sup>Required</sup> <a name="headerName" id="cloudfront-oac-binder.S3OacOriginCustomHeader.property.headerName"></a>

```typescript
public readonly headerName: string;
```

- *Type:* string

Header name.

---

##### `headerValue`<sup>Required</sup> <a name="headerValue" id="cloudfront-oac-binder.S3OacOriginCustomHeader.property.headerValue"></a>

```typescript
public readonly headerValue: string;
```

- *Type:* string

Header value.

---

### S3OacOriginProps <a name="S3OacOriginProps" id="cloudfront-oac-binder.S3OacOriginProps"></a>

S3 origin addressed by its regional domain name and an origin access control.

#### Initializer <a name="Initializer" id="cloudfront-oac-binder.S3OacOriginProps.Initializer"></a>

```typescript
import { S3OacOriginProps } from 'cloudfront-oac-binder'

const s3OacOriginProps: S3OacOriginProps = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#cloudfront-oac-binder.S3OacOriginProps.property.bucketRegionalDomainName">bucketRegionalDomainName</a></code> | <code>string</code> | Bucket regional domain name (`bucket.bucketRegionalDomainName`). A token is accepted. |
| <code><a href="#cloudfront-oac-binder.S3OacOriginProps.property.originAccessControl">originAccessControl</a></code> | <code>aws-cdk-lib.aws_cloudfront.IOriginAccessControl</code> | Origin access control in the same stack as the distribution. |
| <code><a href="#cloudfront-oac-binder.S3OacOriginProps.property.customHeaders">customHeaders</a></code> | <code><a href="#cloudfront-oac-binder.S3OacOriginCustomHeader">S3OacOriginCustomHeader</a>[]</code> | Headers CloudFront adds when it calls the bucket. |
| <code><a href="#cloudfront-oac-binder.S3OacOriginProps.property.originPath">originPath</a></code> | <code>string</code> | Path CloudFront appends to the bucket domain. |
| <code><a href="#cloudfront-oac-binder.S3OacOriginProps.property.originShieldRegion">originShieldRegion</a></code> | <code>string</code> | Region where Origin Shield runs. |

---

##### `bucketRegionalDomainName`<sup>Required</sup> <a name="bucketRegionalDomainName" id="cloudfront-oac-binder.S3OacOriginProps.property.bucketRegionalDomainName"></a>

```typescript
public readonly bucketRegionalDomainName: string;
```

- *Type:* string

Bucket regional domain name (`bucket.bucketRegionalDomainName`). A token is accepted.

---

##### `originAccessControl`<sup>Required</sup> <a name="originAccessControl" id="cloudfront-oac-binder.S3OacOriginProps.property.originAccessControl"></a>

```typescript
public readonly originAccessControl: IOriginAccessControl;
```

- *Type:* aws-cdk-lib.aws_cloudfront.IOriginAccessControl

Origin access control in the same stack as the distribution.

Use an S3 access control.
A same-app control with a different origin type fails at construction.
An imported control is not checked, because its origin type is unknown.

---

##### `customHeaders`<sup>Optional</sup> <a name="customHeaders" id="cloudfront-oac-binder.S3OacOriginProps.property.customHeaders"></a>

```typescript
public readonly customHeaders: S3OacOriginCustomHeader[];
```

- *Type:* <a href="#cloudfront-oac-binder.S3OacOriginCustomHeader">S3OacOriginCustomHeader</a>[]

Headers CloudFront adds when it calls the bucket.

Omitted values are left out of the template.

---

##### `originPath`<sup>Optional</sup> <a name="originPath" id="cloudfront-oac-binder.S3OacOriginProps.property.originPath"></a>

```typescript
public readonly originPath: string;
```

- *Type:* string

Path CloudFront appends to the bucket domain.

A resolved value gains a leading slash and loses a trailing slash. A token is kept as given.
Omitted values are left out of the template.

---

##### `originShieldRegion`<sup>Optional</sup> <a name="originShieldRegion" id="cloudfront-oac-binder.S3OacOriginProps.property.originShieldRegion"></a>

```typescript
public readonly originShieldRegion: string;
```

- *Type:* string

Region where Origin Shield runs.

Omitted values are left out of the template.

---

## Classes <a name="Classes" id="Classes"></a>

### FunctionUrlOacOrigin <a name="FunctionUrlOacOrigin" id="cloudfront-oac-binder.FunctionUrlOacOrigin"></a>

- *Implements:* aws-cdk-lib.aws_cloudfront.IOrigin

CloudFront origin for a Lambda Function URL in any region.

`bind` returns only the origin property. Invoke permission stays in the
function's stack. The class is an {@link IOrigin}, so a distribution behavior
or an origin group can take it.

#### Initializers <a name="Initializers" id="cloudfront-oac-binder.FunctionUrlOacOrigin.Initializer"></a>

```typescript
import { FunctionUrlOacOrigin } from 'cloudfront-oac-binder'

new FunctionUrlOacOrigin(props: FunctionUrlOacOriginProps)
```

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#cloudfront-oac-binder.FunctionUrlOacOrigin.Initializer.parameter.props">props</a></code> | <code><a href="#cloudfront-oac-binder.FunctionUrlOacOriginProps">FunctionUrlOacOriginProps</a></code> | Function URL and the origin access control in the distribution stack. |

---

##### `props`<sup>Required</sup> <a name="props" id="cloudfront-oac-binder.FunctionUrlOacOrigin.Initializer.parameter.props"></a>

- *Type:* <a href="#cloudfront-oac-binder.FunctionUrlOacOriginProps">FunctionUrlOacOriginProps</a>

Function URL and the origin access control in the distribution stack.

---

#### Methods <a name="Methods" id="Methods"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#cloudfront-oac-binder.FunctionUrlOacOrigin.bind">bind</a></code> | Binds the origin to the associated Distribution. |

---

##### `bind` <a name="bind" id="cloudfront-oac-binder.FunctionUrlOacOrigin.bind"></a>

```typescript
public bind(scope: Construct, options: OriginBindOptions): OriginBindConfig
```

Binds the origin to the associated Distribution.

Can be used to grant permissions, create dependent resources, etc.

###### `scope`<sup>Required</sup> <a name="scope" id="cloudfront-oac-binder.FunctionUrlOacOrigin.bind.parameter.scope"></a>

- *Type:* constructs.Construct

---

###### `options`<sup>Required</sup> <a name="options" id="cloudfront-oac-binder.FunctionUrlOacOrigin.bind.parameter.options"></a>

- *Type:* aws-cdk-lib.aws_cloudfront.OriginBindOptions

---




### S3OacOrigin <a name="S3OacOrigin" id="cloudfront-oac-binder.S3OacOrigin"></a>

- *Implements:* aws-cdk-lib.aws_cloudfront.IOrigin

CloudFront origin for an S3 bucket in any region.

`bind` returns only the origin property. The bucket policy stays in the
bucket's stack. The class is an {@link IOrigin}, so a distribution behavior
or an origin group can take it.

#### Initializers <a name="Initializers" id="cloudfront-oac-binder.S3OacOrigin.Initializer"></a>

```typescript
import { S3OacOrigin } from 'cloudfront-oac-binder'

new S3OacOrigin(props: S3OacOriginProps)
```

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#cloudfront-oac-binder.S3OacOrigin.Initializer.parameter.props">props</a></code> | <code><a href="#cloudfront-oac-binder.S3OacOriginProps">S3OacOriginProps</a></code> | Bucket regional domain name and the origin access control in the distribution stack. |

---

##### `props`<sup>Required</sup> <a name="props" id="cloudfront-oac-binder.S3OacOrigin.Initializer.parameter.props"></a>

- *Type:* <a href="#cloudfront-oac-binder.S3OacOriginProps">S3OacOriginProps</a>

Bucket regional domain name and the origin access control in the distribution stack.

---

#### Methods <a name="Methods" id="Methods"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#cloudfront-oac-binder.S3OacOrigin.bind">bind</a></code> | Binds the origin to the associated Distribution. |

---

##### `bind` <a name="bind" id="cloudfront-oac-binder.S3OacOrigin.bind"></a>

```typescript
public bind(scope: Construct, options: OriginBindOptions): OriginBindConfig
```

Binds the origin to the associated Distribution.

Can be used to grant permissions, create dependent resources, etc.

###### `scope`<sup>Required</sup> <a name="scope" id="cloudfront-oac-binder.S3OacOrigin.bind.parameter.scope"></a>

- *Type:* constructs.Construct

---

###### `options`<sup>Required</sup> <a name="options" id="cloudfront-oac-binder.S3OacOrigin.bind.parameter.options"></a>

- *Type:* aws-cdk-lib.aws_cloudfront.OriginBindOptions

---





