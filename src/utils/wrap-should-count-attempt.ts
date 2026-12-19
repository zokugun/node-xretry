import type { DefaultRetryError, RetryCountAttemptHook, RetryHistory } from '#/types.js';

import { isBoolean } from '@zokugun/is-it-type';
import { ok } from '@zokugun/xtry';

export function wrapShouldCountAttempt<E = DefaultRetryError>(option: RetryCountAttemptHook<E> | undefined, history: RetryHistory<E>): RetryCountAttemptHook<E> {
	return (error, context, options, startTime) => {
		const intent = history.last()!;

		if(isBoolean(intent.shouldCountAttempt)) {
			return ok(intent.shouldCountAttempt);
		}
		else if(option) {
			return option(error, context, options, startTime);
		}
		else {
			return ok(true);
		}
	}
}
