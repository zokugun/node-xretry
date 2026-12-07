import { err, OK_FALSE, OK_TRUE } from '@zokugun/xtry';
import { expect, it } from 'vitest';
import { xretry } from '../src/xretry.js';

it('skip-1', async () => { // {{{
	const startTime = Date.now();

	let skipped = 0;

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 50,
		retries: 3,
		shouldCountAttempt: (error, context) => {
			if(skipped >= 1) {
				return OK_TRUE;
			}

			skipped += 1;

			return OK_FALSE;
		},
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[exhausted] failed');
	expect(Date.now() - startTime).toBeBetween(200, 300);
}); // }}}

it('skip-3', async () => { // {{{
	const startTime = Date.now();

	let skipped = 0;

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 50,
		retries: 3,
		shouldCountAttempt: (error, context) => {
			if(skipped >= 3) {
				return OK_TRUE;
			}

			skipped += 1;

			return OK_FALSE;
		},
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[exhausted] failed');
	expect(Date.now() - startTime).toBeBetween(300, 400);
}); // }}}
