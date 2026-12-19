import type { AsyncResult, YResult, Result } from '@zokugun/xtry';
import type { RetryCountAttemptHook, RetryIntent, RetryOptions } from '#/types.js';

import { err, OK_TRUE, yech, yok, YOK } from '@zokugun/xtry';
import { expect, it } from 'vitest';

import { xretry } from '#/index.js';

it('success', async () => { // {{{
	const result = await xretry(() => YOK);

	expect(result.fails).to.be.false;
}); // }}}

it('fails', async () => { // {{{
	const result = await xretry(() => err('failed'));

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[exhausted] failed');
}); // }}}

it('preserves the success value type for fail-fast YResults', async () => { // {{{
	const operation = async (): Promise<YResult<string, string, { error?: string }>> => yok('success');
	const result: Result<string, string> = await xretry(async () => {
		const result = await operation();

		if(result.fails || result.success) {
			return result;
		}

		if(result.issue.error) {
			return yech(result.issue.error);
		}

		return yech('retry');
	}, {
		createError: () => 'exhausted',
		failFast: true,
	});

	expect(result.value).to.eql('success');
}); // }}}

it('preserves generic success values for fail-fast results', async () => { // {{{
	function retryGeneric<T>(operation: () => Promise<YResult<T, string, { error?: string }>>, options: RetryOptions<string>): AsyncResult<T, string> {
		return xretry(async () => {
			const result = await operation();

			if(result.fails || result.success) {
				return result;
			}

			return yech(result.issue.error ?? 'retry');
		}, {
			...options,
			failFast: true,
		});
	}

	function retryGenericIntent<T, E extends Exclude<unknown, undefined>>(operation: () => Promise<YResult<T, E, RetryIntent<E>>>, options: RetryOptions<E>): AsyncResult<T, E> {
		const shouldCountAttempt: RetryCountAttemptHook<E> = (error, context, retryOptions, startTime) => {
			if(options.shouldCountAttempt) {
				return options.shouldCountAttempt(error, context, retryOptions, startTime);
			}

			return OK_TRUE;
		};

		return xretry(async () => {
			const result = await operation();

			if(result.fails || result.success) {
				return result;
			}

			return yech(options.createError ? await options.createError('aborted', result.issue) : 'retry' as E);
		}, {
			...options,
			failFast: true,
			shouldCountAttempt,
		});
	}

	const options: RetryOptions<string> = { createError: () => 'exhausted' };
	const result = await retryGeneric(async () => yok('success'), options);
	const intentResult = await retryGenericIntent(async () => yok('success'), options);

	expect(result.value).to.eql('success');
	expect(intentResult.value).to.eql('success');
}); // }}}
