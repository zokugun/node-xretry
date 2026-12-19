import type { CalculateDelay, DefaultRetryError, RetryHistory } from '#/types.js';

import { calculateRetryDelayFallback } from '#/calculate-retry-delay-fallback.js';

export function wrapCalculateDelay<E = DefaultRetryError>(option: CalculateDelay<E> | undefined, history: RetryHistory<E>): CalculateDelay<E> {
	return (context, delayOptions, retryOptions, startTime) => {
		const intent = history.last()!;

		if(intent.delay) {
			return intent.delay;
		}
		else if(option) {
			return option(context, delayOptions, retryOptions, startTime);
		}
		else {
			return calculateRetryDelayFallback(context.tick, delayOptions);
		}
	}
}
