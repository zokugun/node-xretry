import { OK } from '@zokugun/xtry';
import { expect, it } from 'vitest';

import { xretry } from '../src/xretry.js';
import { sleep } from './utils/sleep.js';

it('exhausted', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(async () => {
		await sleep(5000);

		return OK;
	}, {
		attemptTimeout: 100,
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 100,
		retries: 1,
		timeout: 3000,
	});

	expect(result.fails).to.be.true;

	if(result.error?.startsWith('[exhausted]')) {
		expect(result.error).to.equal('[exhausted][timeout] The operation was aborted due to timeout');
		expect(Date.now() - startTime).toBeBetween(290, 350);
	}
	else {
		expect(result.error).to.equal('[timeout] The operation was aborted due to timeout');
		expect(Date.now() - startTime).toBeBetween(2990, 3100);
	}
}); // }}}

it('timeout', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(async () => {
		await sleep(5000);

		return OK;
	}, {
		attemptTimeout: 100,
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 20,
		retries: 30,
		timeout: 1000,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.include('[timeout] The operation was aborted due to timeout');
	expect(Date.now() - startTime).toBeBetween(900, 1100);
}); // }}}
