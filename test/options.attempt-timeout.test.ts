import { OK } from '@zokugun/xtry';
import { expect, it } from 'vitest';

import { xretry } from '../src/xretry.js';
import { sleep } from './utils/sleep.js';

it('exhausted', async () => { // {{{
	// const startTime = Date.now();

	const result = await xretry(async () => {
		await sleep(5000);

		return OK;
	}, {
		attemptTimeout: 100,
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 20,
		retries: 3,
		timeout: 3000,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.contains('aborted');

	// expect(result.error).to.contains('exhausted');
	// expect(Date.now() - startTime).toBeBetween(400, 500);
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
	expect(result.error).to.contains('aborted');
	expect(Date.now() - startTime).toBeBetween(900, 1100);
}); // }}}
