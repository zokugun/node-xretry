import type { AsyncResult, Result, YResult } from '@zokugun/xtry';
import type { RetryOptions, RetryContext, CalculateDelayOptions, MaybePromise, DefaultRetryError } from './types.js';

import { err, ok } from '@zokugun/xtry';

import { calculateDelay } from './utils/calculate-delay.js';
import { runOperationWithAbort } from './utils/run-operation-with-abort.js';
import { setAbortableTimeout } from './utils/set-abortable-timeout.js';
import { toDefaultError } from './utils/to-default-error.js';

export async function xretry<T>(operation: (signal?: AbortSignal) => MaybePromise<YResult<T, string, string>>, options: RetryOptions<string> & { softFail: true }): AsyncResult<T, string>;
export async function xretry<T, E = DefaultRetryError>(operation: (signal?: AbortSignal) => MaybePromise<YResult<T, E, E>>, options: RetryOptions<E> & { softFail: true }): AsyncResult<T, E>;
export async function xretry<T>(operation: (signal?: AbortSignal) => MaybePromise<Result<T, string>>, options?: RetryOptions<string>): AsyncResult<T, string>;
export async function xretry<T, E = DefaultRetryError>(operation: (signal?: AbortSignal) => MaybePromise<Result<T, E>>, options: RetryOptions<E>): AsyncResult<T, E>;
export async function xretry<T, E = DefaultRetryError>(operation: (signal?: AbortSignal) => MaybePromise<Result<T, E>>, options: RetryOptions<E> = {} as RetryOptions<E>): AsyncResult<T, E> {
	const createError = options.createError ?? toDefaultError<E>;

	let signal: AbortSignal | undefined;

	if(options.signal) {
		if(options.signal.aborted) {
			return err(await createError('aborted'));
		}

		if(options.timeout) {
			signal = AbortSignal.any([AbortSignal.timeout(options.timeout), options.signal]);
		}
		else {
			signal = options.signal;
		}
	}
	else {
		if(options.timeout) {
			signal = AbortSignal.timeout(options.timeout);
		}
	}

	// const calcDelay = options.calculateDelay ?? calculateDelay;
	const calcOptions: CalculateDelayOptions = {
		factor: options.delayFactor ?? 0,
		jitter: options.delayJitter ?? 0,
		max: Math.max(options.maxDelay ?? options.timeout ?? Number.POSITIVE_INFINITY, options.minDelay ?? 1000),
		min: options.minDelay ?? 1000,
	};
	const context: RetryContext = {
		attempt: 0,
		delay: 0,
		retries: (options.retries && options.retries > 0) ? options.retries : 0,
		tick: 0,
	};
	const drift = options.delayDrift ?? 10;
	const softFail = options.softFail ?? false;
	const unref = options.unref ?? true;
	const startTime = performance.now();

	do {
		let attemptSignal = signal;

		if(options.calculateTimeout) {
			const timeout = await options.calculateTimeout(Object.freeze({ ...context }), options, startTime);

			if(signal) {
				attemptSignal = AbortSignal.any([AbortSignal.timeout(timeout), signal]);
			}
			else {
				attemptSignal = AbortSignal.timeout(timeout);
			}
		}
		else if(options.attemptTimeout) {
			if(signal) {
				attemptSignal = AbortSignal.any([AbortSignal.timeout(options.attemptTimeout), signal]);
			}
			else {
				attemptSignal = AbortSignal.timeout(options.attemptTimeout);
			}
		}

		const outcome = await runOperationWithAbort(operation, attemptSignal);

		let error: E;

		if(outcome.aborted) {
			if(signal?.aborted) {
				return err(await createError(signal.reason.code === DOMException.TIMEOUT_ERR ? 'timeout' : 'aborted', signal.reason));
			}

			error = await createError('timeout', attemptSignal!.reason);
		}
		else if(softFail) {
			const result = outcome.value as YResult<T, E, E>;

			if(result.fails) {
				return result;
			}
			else if(result.success) {
				return ok(result.value);
			}

			error = result.issue;
		}
		else {
			const result = outcome.value;

			if(!result.fails) {
				return ok(result.value);
			}

			error = result.error;
		}

		if(signal?.aborted) {
			return err(await createError(signal.reason.code === DOMException.TIMEOUT_ERR ? 'timeout' : 'aborted', error));
		}

		if(options.onFailed) {
			const freezedContext = Object.freeze({ ...context });

			if(Array.isArray(options.onFailed)) {
				for(const hook of options.onFailed) {
					const result = await hook(error, freezedContext, options, startTime);

					if(result.fails) {
						return result;
					}
				}
			}
			else {
				const result = await options.onFailed(error, freezedContext, options, startTime);

				if(result.fails) {
					return result;
				}
			}
		}

		context.tick += 1;

		if(options.shouldCountAttempt) {
			const freezedContext = Object.freeze({ ...context });

			const hookResult = await options.shouldCountAttempt(error, freezedContext, options, startTime);

			if(hookResult.fails) {
				return hookResult;
			}
			else if(hookResult.value) {
				context.attempt += 1;
			}
		}
		else {
			context.attempt += 1;
		}

		if(context.attempt > context.retries) {
			return err(await createError('exhausted', error));
		}

		if(options.calculateDelay) {
			context.delay = await options.calculateDelay(Object.freeze({ ...context }), calcOptions, options, startTime);
		}
		else {
			context.delay = calculateDelay(context.tick, calcOptions);
		}

		if(context.delay > 0) {
			await new Promise((resolve) => {
				setAbortableTimeout(resolve, context.delay, drift, unref, signal);
			});
		}

		if(signal?.aborted) {
			return err(await createError(signal.reason.code === DOMException.TIMEOUT_ERR ? 'timeout' : 'aborted', error));
		}
	}
	// eslint-disable-next-line no-constant-condition
	while(true);
}
