import { err, OK } from '@zokugun/xtry';
import { expect, it } from 'vitest';

import { xretry } from '../src/xretry.js';

it('100-250', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 100,
		retries: 5,
		timeout: 250,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[timeout] failed');
	expect(Date.now() - startTime).toBeBetween(240, 300);
}); // }}}

it('250-300', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 250,
		retries: 5,
		timeout: 300,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[timeout] failed');
	expect(Date.now() - startTime).toBeBetween(290, 350);
}); // }}}

it('timeout', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(async () => {
		await new Promise((resolve) => {
			setTimeout(() => {
				resolve('timeout');
			}, 5000);
		});

		return OK;
	}, {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 20,
		retries: 3,
		timeout: 500,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[timeout] The operation was aborted due to timeout');
	expect(Date.now() - startTime).toBeBetween(490, 600);
}); // }}}
