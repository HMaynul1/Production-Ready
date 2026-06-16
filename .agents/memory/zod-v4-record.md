---
name: Zod v4 record syntax
description: z.record() in Zod v4 requires 2 arguments, unlike v3 where 1 was enough
---

In Zod v4 (imported via `zod/v4` subpath), `z.record()` requires both a key and value schema:

**Wrong (v3 style):**
```ts
z.record(z.unknown())
```

**Correct (v4 style):**
```ts
z.record(z.string(), z.unknown())
```

**Why:** Zod v4 made the key schema explicit. The catalog pin is `^3.x` but ships v4 under the `zod/v4` subpath — so this affects all server code that imports from `zod/v4`.

**How to apply:** Any time you add a `z.record()` call in server code, always supply both key and value schemas.
