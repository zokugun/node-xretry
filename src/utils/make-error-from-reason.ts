import { type RetryErrorReason } from '../types.js';

export function makeErrorFromReason<E = string>(reason: RetryErrorReason, error?: unknown): E {
	if(typeof error === 'string') {
		return `[${reason}] ${error}` as E;
	}
	else {
		return reason as E;
	}
}
