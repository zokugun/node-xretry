[@zokugun/xretry](https://github.com/zokugun/node-xretry)
==========================================================

[![MIT licensed](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![NPM Version](https://img.shields.io/npm/v/@zokugun/xretry.svg?colorB=green)](https://www.npmjs.com/package/@zokugun/xretry)
[![Donation](https://img.shields.io/badge/donate-ko--fi-green)](https://ko-fi.com/daiyam)
[![Donation](https://img.shields.io/badge/donate-liberapay-green)](https://liberapay.com/daiyam/donate)
[![Donation](https://img.shields.io/badge/donate-paypal-green)](https://paypal.me/daiyam99)

> Retries failed async operations with configurable delays, jitter, and exponential growth. Supports timeouts, abort signals, and hooks to handle failures or limit attempts.

Features
--------

- **Retry Loop**: runs the operation until it succeeds or attempt count is reached
- **Max Retries**: limits how many failures are tolerated before giving up
- **Soft-Fail Mode**: returns the result directly on failure instead of retrying
- **Attempt Counting Hook**: decide whether a specific error should consume an attempt
- **Failure Hook**: run custom logic after each failed operation
- **Result-Type Integration**: works with `Result` types for uniform success/failure handling
- **Intent-Aware Retries**: pass retry intent and history to an operation, and adjust its arguments for the next attempt
- **Early Return on Abort**: stops immediately when the abort signal fires

Installation
------------

```bash
npm add @zokugun/xretry
```

Quick Start
-----------

The `xretry` function runs an operation that might fail, and retries it based on your settings. Below are three examples showing its main features.

### 1. Basic retry with a standard result

This example wraps a function returning a `Result`. It retries up to three times when the operation fails.

```typescript
import type { Result } from '@zokugun/xtry';

import { xretry } from '@zokugun/xretry';
import { err, ok } from '@zokugun/xtry';

type Data = { id: string };

async function fetchData(): Promise<Result<Data, string>> {
   const success = Math.random() > 0.5;

   return success ? ok({ id: '1' }) : err('network error');
}

export async function main(): Promise<Result<Data, string>> {
   return xretry(fetchData, { retries: 3 });
}
```

### 2. Custom delays and failure hooks

This example sets custom delay values, adds jitter, and logs each failed attempt.

```typescript
import type { RetryContext } from '@zokugun/xretry';
import type { Result } from '@zokugun/xtry';

import { xretry } from '@zokugun/xretry';
import { err, OK } from '@zokugun/xtry';

async function unstableCall(): Promise<Result<string, string>> {
   return err('timeout');
}

export async function main(): Promise<Result<string, string>> {
   return xretry(unstableCall, {
      delayFactor: 2,
      delayJitter: 100,
      maxDelay: 2000,
      minDelay: 200,
      onFailed: (_error: string, context: RetryContext): DResult<void, string> => {
         console.log(`attempt ${context.attempt} failed after ${context.delay}ms`);

         return OK;
      },
      retries: 5,
   });
}
```

### 3. fail-fast mode with a `YResult`

Use fail-fast mode when the operation returns a `YResult`. It returns early on clear success or failure, and handles inconclusive states without throwing.

```typescript
import type { AsyncResult, YResult } from '@zokugun/xtry';

import { xretry } from '@zokugun/xretry';
import { err, yech, yok } from '@zokugun/xtry';

function createSoftOperation(): (signal?: AbortSignal) => Promise<YResult<string, string, string>> {
   let attempts = 0;

   return async (signal) => {
      if(signal?.aborted) {
         return err('aborted');
      }

      attempts += 1;

      if(attempts < 3) {
         return yech(`stale on attempt ${attempts}`);
      }

      return yok('fresh data');
   };
}

export async function main(): AsyncResult<boolean, string> {
   const operation = createSoftOperation();

   return xretry(operation, { failFast: true });
}
```

### 4. Retry with intent and history

Use `xretryWithIntent` when an operation can explain why it needs another attempt. The next call receives a history of prior intents, and a merge function can update its arguments before that call.

```typescript
import type { RetryHistory, RetryIntent } from '@zokugun/xretry';
import type { Result, YResult } from '@zokugun/xtry';

import { xretryWithIntent } from '@zokugun/xretry';
import { yok, yech } from '@zokugun/xtry';

async function refresh(
   history: RetryHistory<string>,
   _signal: AbortSignal | undefined,
   query: string,
): Promise<YResult<string, string, RetryIntent<string>>> {
   if(history.count('stale') === 0) {
      return yech({ cause: 'stale', delay: 200 });
   }

   return yok(query);
}

export async function main(): Promise<Result<string, string>> {
   return xretryWithIntent(
      refresh,
      ['initial query'],
      { retries: 2 },
      (args, intent): [string] => [intent.cause === 'stale' ? 'refreshed query' : args[0]]
   );
}
```

API reference
-------------

## Main Function

### `xretry`

Retries an async operation on failure using exponential backoff. Returns an `AsyncResult`.

```typescript
function xretry<T, E = RetryErrorReason>(
   operation: (signal?: AbortSignal) => MaybePromise<Result<T, E>>,
   options?: RetryOptions<E>
): AsyncResult<T, E>
```

**Parameters:**

- `operation` — function to retry. Receives an optional `AbortSignal`. Should return a `Result`.
- `options` — configuration object (see `RetryOptions`).

**Overloads:**

When using `failFast: true`, the operation must return a `YResult<T, E, E>` instead of `Result<T, E>`. This lets you distinguish between hard errors (return immediately) and soft failures (retry).

```typescript
// failFast overload: returns YResult from operation
xretry<T>(operation, { failFast: true }): AsyncResult<T, string>

xretry<T, E>(operation, { failFast: true }): AsyncResult<T, E>

// normal overload: returns Result from operation
xretry<T>(operation): AsyncResult<T, string>

xretry<T, E>(operation): AsyncResult<T, E>
```

---

### `xretryWithIntent`

Retries an operation that returns a `YResult` with `RetryIntent` as its issue type. It passes the operation a history of previous intents and merges each retry's intent into the operation arguments before the next call.

```typescript
function xretryWithIntent<T, E, Args extends unknown[]>(
   operation: RetryIntentOperation<T, E, Args>,
   args: Args,
   options: RetryOptions<E>,
   merge: (base: Args, intent: RetryIntent<E>) => Args
): AsyncResult<T, E>
```

An intent can provide an `error`, or a `cause` with optional `delay` and `shouldCountAttempt` overrides. `history.count()` returns the number of intents so far; `history.count(cause)` counts only matching causes, and `history.last()` returns the most recent intent. When an intent doesn't specify an override, the corresponding `calculateDelay` or `shouldCountAttempt` option (or its default) is used.

---

### Exported fallback helpers

- `calculateRetryDelayFallback(tick, options)` calculates the built-in retry delay from `CalculateDelayOptions`.
- `createRetryErrorFallback(reason, cause?)` creates the default error value for a retry failure.

---

## Types

### `RetryOptions<E>`

Configuration for the retry loop. All fields are optional unless noted.

| Field                | Type                                               | Default                 | Description                                                                                                                            |
| -------------------- | -------------------------------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `attemptTimeout`     | `number`                                           | —                       | Maximum duration of each attempt. On expiry, aborts its signal and retries; the operation should honor the signal to stop its own work |
| `calculateDelay`     | `CalculateDelay<E>`                                | built-in                | Override delay calculation entirely                                                                                                    |
| `calculateTimeout`   | `CalculateTimeout<E>`                              | —                       | Calculate the timeout in ms for each attempt. Ignored when `attemptTimeout` is set                                                     |
| `createError`        | `(reason: RetryErrorReason, cause?: unknown) => E` | `createRetryErrorFallback` | Custom error factory. Receives reason and the last operational error                                                                   |
| `delayDrift`         | `number`                                           | `10`                    | Max drift in ms when polling for timeout-based delays                                                                                  |
| `delayFactor`        | `number`                                           | `0`                     | Exponential factor. `0` = no backoff (fixed delay). `1` = linear. `2` = classic doubling                                               |
| `delayJitter`        | `number`                                           | `0`                     | Random noise added to each delay                                                                                                       |
| `failFast`           | `boolean`                                          | `false`                 | If true, operation returns a `YResult`. An `issue` (soft failure) triggers retry; a hard error aborts immediately                      |
| `maxDelay`           | `number`                                           | `timeout` or `Infinity` | Cap on delay, clamped to `Number.POSITIVE_INFINITY`                                                                                    |
| `minDelay`           | `number`                                           | `1000`                  | Minimum delay in ms between retries                                                                                                    |
| `onFailed`           | `RetryFailedHook \| RetryFailedHook[]`             | —                       | Called after each failure. Return a failing result to short-circuit the loop                                                           |
| `retries`            | `number`                                           | `0`                     | Max attempts after first failure                                                                                                       |
| `shouldCountAttempt` | `RetryCountAttemptHook`                            | —                       | Decide whether a given error counts toward the retry limit. Return `ok(false)` to skip counting                                        |
| `signal`             | `AbortSignal \| null`                              | —                       | External abort signal. Combined with `timeout` if both are set                                                                         |
| `timeout`            | `number`                                           | —                       | Hard limit on total retry duration via `AbortSignal.timeout`                                                                           |
| `unref`              | `boolean`                                          | `true`                  | Call `.unref()` on internal timers so Node won't keep the process alive                                                                |

---

### `RetryContext`

Immutable context passed to hooks on each iteration.

```typescript
type RetryContext = {
   attempt: number;   // how many retries have been consumed so far
   delay: number;     // delay that will be used for the next wait (set after calculation)
   retries: number;   // max retry count from options
   tick: number;      // zero-based iteration counter (0 = first attempt, 1 = first retry, etc.)
}
```

---

### `RetryFailedHook<E>`

```typescript
type RetryFailedHook<E> = (
   error: E,
   context: Readonly<RetryContext>,
   options: RetryOptions<E>,
   startTime: number   // performance.now() at the start of xretry
) => MaybePromise<Result<void, E>>
```

Return `err(...)` to stop retrying early. The error you return becomes the final result.

---

### `RetryCountAttemptHook<E>`

```typescript
type RetryCountAttemptHook<E> = (
   error: E,
   context: Readonly<RetryContext>,
   options: RetryOptions<E>,
   startTime: number
) => MaybePromise<Result<boolean, E>>
```

Return `ok(false)` to skip counting this failure toward the retry limit. Return `err(...)` to abort.

---

### `RetryIntent<E>`, `RetryHistory<E>`, and `RetryIntentOperation<T, E, Args>`

These types describe the intent-aware API. An intent is either an error to associate with the retry, or a cause with optional per-intent retry delay and attempt-count settings.

```typescript
type RetryIntent<E> =
   | { error: E; cause?: undefined; delay?: undefined; shouldCountAttempt?: undefined }
   | { cause: string; delay?: number; error?: undefined; shouldCountAttempt?: boolean }

type RetryHistory<E> = RetryIntent<E>[] & {
   count: (cause?: string) => number;
   last: () => RetryIntent<E> | undefined;
}

type RetryIntentOperation<T, E, Args extends unknown[]> = (
   history: RetryHistory<E>,
   signal: AbortSignal | undefined,
   ...args: Args
) => MaybePromise<YResult<T, E, RetryIntent<E>>>
```

---

### `CalculateDelay`

```typescript
type CalculateDelay<E> = (
   context: Readonly<RetryContext>,
   delayOptions: CalculateDelayOptions,
   retryOptions: RetryOptions<E>,
   startTime: number
) => MaybePromise<number>

type CalculateDelayOptions = {
   factor: number;
   jitter: number;
   max: number;
   min: number;
}
```

The callback runs after a failed attempt when another retry will occur.
- `context` includes the current `tick` and retry `attempt`
- `delayOptions` contains the resolved delay settings
- `retryOptions` is the options passed to `xretry`
- `startTime` is the `performance.now()` value captured when `xretry` started.

Built-in delay behavior (when not overridden):

- If `factor > 0`: `delay = min * factor^(tick - 1)`
- Then add/subtract a random amount up to `jitter`
- Clamp between `min` and `max`
- Round to integer ms

---

### `CalculateTimeout`

Provide this option to calculate a per-attempt timeout dynamically:

```typescript
type CalculateTimeout<E> = (
   context: Readonly<RetryContext>,
   options: RetryOptions<E>,
   startTime: number
) => MaybePromise<number>
```

The callback runs before each attempt and returns its timeout in milliseconds.

---

### `RetryErrorReason`

```typescript
type RetryErrorReason = 'aborted' | 'exhausted' | 'timeout';
```

The three reasons `xretry` can return an error:

- `'aborted'`: the operation was cancelled via signal
- `'exhausted'`: retry count was exceeded
- `'timeout'`: the operation was cancelled via timeout

---

## Caveats

**`failFast` requires `YResult`.** If you set `failFast: true`, your operation must return a `YResult<T, E, E>` (from `@zokugun/xtry`). An `issue` field on that result triggers a retry; an actual error aborts immediately.

**Hooks can short-circuit.** Both `onFailed` and `shouldCountAttempt` may return `err(...)`. This stops the loop immediately and surfaces that error as the final result.

**Delay is calculated after each failure, not before the first attempt.** The first call runs immediately with no wait. Subsequent waits use the calculated delay based on `tick`.

**`unref` defaults to `true`.** Internal timers are unreferenced, meaning they won't keep a Node.js process alive. If you need the process to stay alive until retries finish, set `unref: false`.

**`maxDelay` defaults to `timeout` when present.** If you pass both `timeout` and `minDelay`, `maxDelay` silently becomes the timeout value unless you override it explicitly.

**The built-in delay formula uses `tick - 1`.** On the first retry (`tick = 1`), `factor^0 = 1`, so the delay equals `min`. The second retry (`tick = 2`) applies the factor once, and so on.

Contributions
-------------

Contributions are most welcome. Please:
- Open issues and feature requests under the repository discussions.
- Follow the [`CONTRIBUTING.md`](./CONTRIBUTING.md).

Donations
---------

Support this project by becoming a financial contributor.

<table>
    <tr>
        <td><img src="https://raw.githubusercontent.com/daiyam/assets/master/icons/256/funding_kofi.png" alt="Ko-fi" width="80px" height="80px"></td>
        <td><a href="https://ko-fi.com/daiyam" target="_blank">ko-fi.com/daiyam</a></td>
    </tr>
    <tr>
        <td><img src="https://raw.githubusercontent.com/daiyam/assets/master/icons/256/funding_liberapay.png" alt="Liberapay" width="80px" height="80px"></td>
        <td><a href="https://liberapay.com/daiyam/donate" target="_blank">liberapay.com/daiyam/donate</a></td>
    </tr>
    <tr>
        <td><img src="https://raw.githubusercontent.com/daiyam/assets/master/icons/256/funding_paypal.png" alt="PayPal" width="80px" height="80px"></td>
        <td><a href="https://paypal.me/daiyam99" target="_blank">paypal.me/daiyam99</a></td>
    </tr>
</table>

License
-------

Copyright &copy; 2026-present Baptiste Augrain

Licensed under the [MIT license](https://opensource.org/licenses/MIT).
