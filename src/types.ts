import type { Result } from '@zokugun/xtry';

export type MaybeArray<T> = T | T[];
export type MaybePromise<T> = T | Promise<T>;

type RetryOptionsBase<E> = {
	attemptTimeout?: number;
	calculateDelay?: CalculateDelay<E>;
	calculateTimeout?: CalculateTimeout<E>;
	delayDrift?: number;
	delayFactor?: number;
	delayJitter?: number;
	failFast?: boolean;
	maxDelay?: number;
	minDelay?: number;
	// invoked on each failure
	onFailed?: MaybeArray<RetryFailedHook<E>>;
	retries?: number;
	// decide if this failure should consume a retry
	shouldCountAttempt?: RetryCountAttemptHook<E>;
	signal?: AbortSignal | null;
	timeout?: number;
	unref?: boolean;
};

export type RetryOptionsCreateError<E> = [E] extends [string]
	? { createError?: (reason: RetryErrorReason, cause?: unknown) => MaybePromise<E> }
	: { createError: (reason: RetryErrorReason, cause?: unknown) => MaybePromise<E> };

export type RetryOptions<E = DefaultRetryError> = RetryOptionsBase<E> & RetryOptionsCreateError<E>;
export type FailFastRetryOptions<E = DefaultRetryError> = RetryOptions<E> & { failFast: true };

export type RetryErrorReason = 'aborted' | 'exhausted' | 'timeout';

export type DefaultRetryError = `[${RetryErrorReason}]${string}`;

export type RetryContext = {
	attempt: number;
	delay: number;
	retries: number;
	tick: number;
};

export type RetryCountAttemptHook<E> = (error: E, context: Readonly<RetryContext>, options: RetryOptions<E>, startTime: number) => MaybePromise<Result<boolean, E>>;
export type RetryFailedHook<E> = (error: E, context: Readonly<RetryContext>, options: RetryOptions<E>, startTime: number) => MaybePromise<Result<void, E>>;

export type CalculateDelay<E> = (context: Readonly<RetryContext>, delayOptions: CalculateDelayOptions, retryOptions: RetryOptions<E>, startTime: number) => MaybePromise<number>;
export type CalculateDelayOptions = {
	factor: number;
	jitter: number;
	max: number;
	min: number;
};

export type CalculateTimeout<E> = (context: Readonly<RetryContext>, options: RetryOptions<E>, startTime: number) => MaybePromise<number>;
