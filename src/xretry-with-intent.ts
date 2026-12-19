import type { AsyncResult } from '@zokugun/xtry';
import type { DefaultRetryError, RetryIntent, RetryIntentOperation, RetryOptions } from '#/types.js';

import { yech } from '@zokugun/xtry';

import { createRetryErrorFallback } from './create-retry-error-fallback.js';
import { History } from './utils/history.js';
import { wrapCalculateDelay } from './utils/wrap-calculate-delay.js';
import { wrapShouldCountAttempt } from './utils/wrap-should-count-attempt.js';
import { xretry } from './xretry.js';

export async function xretryWithIntent<T, E = DefaultRetryError, Args extends Array<unknown> = unknown[]>(
	operation: RetryIntentOperation<T, E, Args>,
	args: Args,
	options: RetryOptions<E>,
	merge: (base: Args, indent: RetryIntent<E>) => Args,
): AsyncResult<T, E> {
	const createError = options.createError ?? createRetryErrorFallback<E>;
	const history = new History<E>();

	let pending: RetryIntent<E> | undefined;

	const result = await xretry(async (signal) => {
		if(pending) {
			args = merge(args, pending);

			pending = undefined;
		}

		const result = await operation(history, signal, ...args);

		if(result.fails || result.success) {
			return result;
		}

		pending = result.issue;

		history.push(pending)

		return yech(await createError('aborted', pending));
	}, {
		...options,
		failFast: true,
		calculateDelay: wrapCalculateDelay(options.calculateDelay, history),
		shouldCountAttempt: wrapShouldCountAttempt(options.shouldCountAttempt, history),
	});

	return result;
}
