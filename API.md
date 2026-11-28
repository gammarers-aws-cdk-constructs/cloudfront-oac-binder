# API Reference <a name="API Reference" id="api-reference"></a>

## Constructs <a name="Constructs" id="Constructs"></a>

### CloudFrontOacBinder <a name="CloudFrontOacBinder" id="cloudfront-oac-binder.CloudFrontOacBinder"></a>

- *Implements:* constructs.IConstruct, constructs.IDependable

#### Initializers <a name="Initializers" id="cloudfront-oac-binder.CloudFrontOacBinder.Initializer"></a>

```typescript
import { CloudFrontOacBinder } from 'cloudfront-oac-binder'

new CloudFrontOacBinder(scope: Construct, id: string)
```

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#cloudfront-oac-binder.CloudFrontOacBinder.Initializer.parameter.scope">scope</a></code> | <code>constructs.Construct</code> | *No description.* |
| <code><a href="#cloudfront-oac-binder.CloudFrontOacBinder.Initializer.parameter.id">id</a></code> | <code>string</code> | *No description.* |

---

##### `scope`<sup>Required</sup> <a name="scope" id="cloudfront-oac-binder.CloudFrontOacBinder.Initializer.parameter.scope"></a>

- *Type:* constructs.Construct

---

##### `id`<sup>Required</sup> <a name="id" id="cloudfront-oac-binder.CloudFrontOacBinder.Initializer.parameter.id"></a>

- *Type:* string

---

#### Methods <a name="Methods" id="Methods"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#cloudfront-oac-binder.CloudFrontOacBinder.toString">toString</a></code> | Returns a string representation of this construct. |
| <code><a href="#cloudfront-oac-binder.CloudFrontOacBinder.with">with</a></code> | Applies one or more mixins to this construct. |

---

##### `toString` <a name="toString" id="cloudfront-oac-binder.CloudFrontOacBinder.toString"></a>

```typescript
public toString(): string
```

Returns a string representation of this construct.

##### `with` <a name="with" id="cloudfront-oac-binder.CloudFrontOacBinder.with"></a>

```typescript
public with(mixins: ...IMixin[]): IConstruct
```

Applies one or more mixins to this construct.

Mixins are applied in order. The list of constructs is captured at the
start of the call, so constructs added by a mixin will not be visited.
Use multiple `with()` calls if subsequent mixins should apply to added
constructs.

###### `mixins`<sup>Required</sup> <a name="mixins" id="cloudfront-oac-binder.CloudFrontOacBinder.with.parameter.mixins"></a>

- *Type:* ...constructs.IMixin[]

The mixins to apply.

---

#### Static Functions <a name="Static Functions" id="Static Functions"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#cloudfront-oac-binder.CloudFrontOacBinder.isConstruct">isConstruct</a></code> | Checks if `x` is a construct. |

---

##### `isConstruct` <a name="isConstruct" id="cloudfront-oac-binder.CloudFrontOacBinder.isConstruct"></a>

```typescript
import { CloudFrontOacBinder } from 'cloudfront-oac-binder'

CloudFrontOacBinder.isConstruct(x: any)
```

Checks if `x` is a construct.

Use this method instead of `instanceof` to properly detect `Construct`
instances, even when the construct library is symlinked.

Explanation: in JavaScript, multiple copies of the `constructs` library on
disk are seen as independent, completely different libraries. As a
consequence, the class `Construct` in each copy of the `constructs` library
is seen as a different class, and an instance of one class will not test as
`instanceof` the other class. `npm install` will not create installations
like this, but users may manually symlink construct libraries together or
use a monorepo tool: in those cases, multiple copies of the `constructs`
library can be accidentally installed, and `instanceof` will behave
unpredictably. It is safest to avoid using `instanceof`, and using
this type-testing method instead.

###### `x`<sup>Required</sup> <a name="x" id="cloudfront-oac-binder.CloudFrontOacBinder.isConstruct.parameter.x"></a>

- *Type:* any

Any object.

---

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#cloudfront-oac-binder.CloudFrontOacBinder.property.node">node</a></code> | <code>constructs.Node</code> | The tree node. |

---

##### `node`<sup>Required</sup> <a name="node" id="cloudfront-oac-binder.CloudFrontOacBinder.property.node"></a>

```typescript
public readonly node: Node;
```

- *Type:* constructs.Node

The tree node.

---


## Structs <a name="Structs" id="Structs"></a>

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
| <code><a href="#cloudfront-oac-binder.FunctionUrlOacOriginProps.property.customHeaders">customHeaders</a></code> | <code>{[ key: string ]: string}</code> | Headers CloudFront adds when it calls the Function URL. |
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

Use a Lambda Function URL access control. A mismatched origin type fails at deploy time.

---

##### `customHeaders`<sup>Optional</sup> <a name="customHeaders" id="cloudfront-oac-binder.FunctionUrlOacOriginProps.property.customHeaders"></a>

```typescript
public readonly customHeaders: {[ key: string ]: string};
```

- *Type:* {[ key: string ]: string}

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





