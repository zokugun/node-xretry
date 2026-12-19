import type { RetryHistory, RetryIntent } from '#/index.js';
import type { Result, YResult } from '@zokugun/xtry';

import { yok, yech } from '@zokugun/xtry';
import { expect, it } from 'vitest';

import { xretryWithIntent } from '#/index.js';

// async function refresh(
// 	history: RetryHistory<string>,
// 	_signal: AbortSignal | undefined,
// 	query: string,
// ): Promise<YResult<string, string, RetryIntent<string>>> {
// 	if(history.count('stale') === 0) {
// 		return yech({ cause: 'stale', delay: 200 });
// 	}

// 	return yok(query);
// }

it('uses intent history to update arguments before retrying', async () => {
	const result: Result<string, string> = await xretryWithIntent(
		(history, _signal, query) => {
			if(history.count('stale') === 0) {
				return yech({ cause: 'stale', delay: 200 });
			}

			return yok(query);
		},
		['initial query'],
		{ retries: 2 },
		(args, intent): [string] => [intent.cause === 'stale' ? 'refreshed query' : args[0]],
	);

	expect(result.value).to.eql('refreshed query');
});


it('no stale', async () => {
	const result: Result<string, string> = await xretryWithIntent(
		(_history, _signal, query) => {
			return yok(query);
		},
		['initial query'],
		{ retries: 2 },
		(args, intent): [string] => [intent.cause === 'stale' ? 'refreshed query' : args[0]],
	);

	expect(result.value).to.eql('initial query');
});
