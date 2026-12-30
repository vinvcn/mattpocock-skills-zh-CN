# TypeScript 常用模式

这里给出 `SKILL.md` 中各条规则的代码示例。背后的原则适用于各种语言。参见 **type-system-discipline** 和 **boundary-discipline** 原则技能。

## 品牌类型

给基础类型加品牌标记，防止混淆。在边界处校验一次，后续代码信任这个类型。

```ts
type AgentId = string & { readonly __brand: "AgentId" };

function isAgentId(input: string): input is AgentId {
  return isUUID(input);
}

function parseAgentId(input: string): AgentId {
  if (!isAgentId(input)) throw new Error(`Invalid agent id: ${input}`);
  return input;
}

function focusAgent(id: AgentId): void {
  /* input is trusted */
}
```

沿用 `readonly __brand: 'X'` 的结构，不要另创一套约定。

## 可辨识联合类型

用字面量判别字段为变体建模。各个变体共享同一个字段名，但该字段在每个变体中的值都不同，因此无法表示不可能出现的组合。

```ts
// Don't. Boolean + optionals lets contradictory states exist.
type DiffState = { loading: boolean; diff?: GitDiff; error?: string };

// Do. Only valid states exist.
type DiffState =
  | { kind: "loading" }
  | { kind: "ready"; diff: GitDiff }
  | { kind: "error"; error: string };
```

选定一个判别字段名（`kind`、`type`、`tag`），始终沿用。

## 构造式建模

用全部合法的组成部分构建类型，避免先选用宽松类型再通过运行时检查加以限制。

用可变长元组表示非空。

```ts
type NonEmpty<T> = [T, ...T[]];

// Don't: T[] plus a length check every caller must repeat
function pickWinner(entries: string[]): string {
  if (entries.length === 0) throw new Error("no entries");
  return entries[Math.floor(Math.random() * entries.length)];
}

// Do: an empty value of the type can't exist
function pickWinner(entries: NonEmpty<string>): string {
  return entries[Math.floor(Math.random() * entries.length)];
}
```

收到普通的 `T[]` 时，用类型守卫收窄一次。此后，类型本身就携带了非空这一信息。

```ts
const isNonEmpty = <T>(arr: T[]): arr is NonEmpty<T> => arr.length > 0;
```

把元素两两配对，表示长度为偶数。

```ts
type Pairs<T> = [T, T][];
```

用起始时间加持续时间表示时间范围。

```ts
// Don't: a comment holds the invariant
type TimeRange = { start: Date; end: Date }; // start <= end

// Do: a negative range can't be written; derive end when needed
type TimeRange = { start: Date; durationMs: number };
```

让 `durationMs` 保持为普通数字。只有当本应传入持续时间的位置可能误传普通数字时，才按「品牌类型」一节加品牌标记，不要习惯性地加。先选择能让非法状态无法构造的表示方式，再在此基础上提供所需的读取方式（`pairs.flat()`、辅助函数 `rangeEnd()`）。

## 能保证操作全定义的最简单类型

无须收紧所有类型。如果每项操作对所有输入都有定义，就保留 `T[]`。

```ts
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0); // [] is 0, fine
```

如果宽松类型迫使使用方做出没有依据的保证，就收紧类型。典型信号包括 `!`、`arr[0] as T`，以及抛出「这不该发生」的异常。

```ts
// Don't: partiality smuggled past the compiler
function newestSession(sessions: Session[]): Session {
  return sessions.at(0)!;
}

// Do: strengthen the input; the assertion disappears
function newestSession(sessions: NonEmpty<Session>): Session {
  return sessions[0];
}
```

另一种对所有输入都有定义的函数签名，是将结果类型放宽为 `Session | undefined`。

## 优先使用 `unknown`，少用 `any`

外部数据始终视为 `unknown`，使用前先收窄类型。

```ts
// Don't
function handle(input: any) {
  return input.foo.bar;
}

// Do
function handle(input: unknown) {
  if (typeof input === "object" && input !== null && "foo" in input) {
    // narrowed; compiler verifies access
  }
}
```

外部来源包括 RPC 载荷、`JSON.parse`、`postMessage`、IPC、文件内容、环境变量和数据库查询结果。

## 优先使用模式定义，再考虑手写类型守卫

在为外部数据手写逐个属性检查的类型守卫之前，先找出仓库现有的运行时模式库和模式定义。由一份模式定义负责校验，并从中推导 TypeScript 类型。不要同时维护一份模式定义、一个重复的接口和一个类型守卫，三者很容易逐渐偏离。

```ts
import { z } from "zod";

const UserSchema = z.object({
  id: z.string().uuid(),
  role: z.enum(["admin", "member"]),
});

type User = z.infer<typeof UserSchema>;

function parseUser(input: unknown): User {
  return UserSchema.parse(input);
}
```

当失败属于预期分支时，使用 `safeParse`。如果仓库使用另一种模式库，就使用等效的类型推导工具。不要为了一个类型守卫引入新的模式库依赖。这条规则优先沿用代码库已信任的模式系统。

## 避免 `as` 类型断言

每次使用 `as` 都可能在运行时崩溃。只有类型系统已经验证了所声称的条件，才能做类型断言。

```ts
import { z } from "zod";

// Don't
const user = data as User;

// Don't
function isUser(data: unknown): data is User {
  return typeof data === "object" && data !== null && "id" in data;
}

// Do
const userSchema = z.object({ id: z.string(), name: z.string() });
type User = z.infer<typeof userSchema>;

function parseUser(data: unknown): User {
  return userSchema.parse(data);
}
```

如果先有类型，就用校验器所证明的类型来标注校验器。这样一来，当校验器证明的条件少于类型要求时，编译器就会拒绝它。从下方的对象中删除 `name`，赋值就无法通过编译。

```ts
type User = { id: string; name: string };

const userSchema: z.ZodType<User> = z.object({ id: z.string(), name: z.string() });
```

重构现有代码以去掉 `as` 时，先找出 TypeScript 无法推导类型的原因。

- 缺少判别字段。添加一个，改用可辨识联合类型。
- 源类型过宽（如 `Record<string, unknown>`）。将其收窄。
- 边界没有类型。使用定义该数据结构的模式来解析。只有尚无模式时才新增。
- 确实无法表达。使用品牌类型或 `satisfies`。

## 类型收窄的优先级

按从首选到最后手段的顺序排列如下。

1. **对可辨识联合类型使用 switch / if。** 编译器会自动收窄类型。
2. **`in` 运算符。** `"key" in obj` 会将范围收窄到包含该键的变体。
3. **`typeof` / `instanceof`。** 用于基础类型和类实例。
4. **用户自定义类型守卫。** 上述方法不足时使用。
5. **`as` 类型断言。** 仅在校验后使用。

```ts
function area(s: Shape): number {
  if ("radius" in s) return Math.PI * s.radius ** 2; // narrowed to circle
  return s.width * s.height; // narrowed to rect
}
```

## 类型守卫

类型守卫必须实际验证所声称的条件。名不副实的守卫比 `as` 更糟。

```ts
function isCircle(s: Shape): s is Shape & { kind: "circle" } {
  return s.kind === "circle";
}
```

能用判别字段收窄类型时，优先这样做。

## 穷尽性

在 default 分支中，将待判别的值赋给类型为 `never` 的局部变量。

```ts
// Value-returning switch
function area(s: Shape): number {
  switch (s.kind) {
    case "circle":
      return Math.PI * s.radius ** 2;
    case "rect":
      return s.width * s.height;
    default: {
      const _exhaustive: never = s;
      return _exhaustive;
    }
  }
}

// Void switch
function handle(s: Shape): void {
  switch (s.kind) {
    case "circle":
      drawCircle(s);
      break;
    case "rect":
      drawRect(s);
      break;
    default: {
      const _exhaustive: never = s;
      void _exhaustive;
    }
  }
}
```

有返回值的 switch 用 return 写法，作为语句使用的 switch 用 void 写法。

## 优先使用 `satisfies`，少用 `as`

`satisfies` 在校验时不会拓宽字面量类型。

```ts
// Don't. Widens, loses literal types.
const config = { theme: "dark", cols: 3 } as Config;

// Do. Validates AND preserves literal types.
const config = { theme: "dark", cols: 3 } satisfies Config;
// config.theme is "dark" (literal), not string
```

## 边界校验

在数据进入系统处校验一次，内部信任类型。参见 **boundary-discipline** 原则技能。

- **传输格式**（proto、JSON-RPC）　解析时使用 `ignoreUnknownFields`，避免前向兼容的改动破坏旧客户端。
- **持久化的 JSON**　使用带版本号的数据块，解析时用 try/catch 包裹。
- **不要在调用链深处重复校验。**

## 从模式定义推导类型

若 `.proto`、OpenAPI 规范、GraphQL 模式或数据库迁移已经定义了数据结构，就从生成的类型推导，无须重复定义。

```ts
// Don't. Duplicate shape, drifts when the schema changes.
type CheckSummary = {
  totalCount: number;
  checks: { name: string; status: string }[];
};
function renderChecks(s: CheckSummary) {
  /* ... */
}

// Do. Derive from the generated schema type.
import type { ChecksMessage } from "<generated module>";
function renderChecks(s: Pick<ChecksMessage, "totalCount" | "checks">) {
  /* ... */
}
```

编写新接口之前，先考虑 `Pick`、`Omit`、`Parameters`、`ReturnType`、`Awaited`、`typeof`。

## 对象参数

```ts
// Don't. Swap two args, still compiles.
openFile(uri, {
  startLineNumber: 10,
  startColumn: 1,
  endLineNumber: 10,
  endColumn: 1,
});

// Do. Order-independent, self-documenting.
openFile({
  uri,
  selection: {
    startLineNumber: 10,
    startColumn: 1,
    endLineNumber: 10,
    endColumn: 1,
  },
});
```

热点路径例外，例如逐帧渲染、分词器、解析器，以及分配开销不可忽视的任何高频循环。
