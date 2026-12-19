import type { DefaultRetryError, RetryErrorReason } from '#/types.js';

import { stringifyError } from '@zokugun/xtry';

export function createRetryErrorFallback<E = DefaultRetryError>(reason: RetryErrorReason, error?: unknown): E {
	if(error) {
		const message = stringifyError(error);

		if(message.startsWith('[')) {
			return `[${reason}]${message}` as E;
		}
		else {
			return `[${reason}] ${message}` as E;
		}
	}
	else {
		return `[${reason}]` as E;
	}
}
