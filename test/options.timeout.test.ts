import { err } from '@zokugun/xtry';
import { expect, it } from 'vitest';
import { xretry } from '../src/xretry.js';

it('20-50', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 20,
		retries: 5,
		timeout: 50,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[aborted] failed');
	expect(Date.now() - startTime).toBeBetween(50, 59);
}); // }}}

it('50-60', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 50,
		retries: 5,
		timeout: 60,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[aborted] failed');
	expect(Date.now() - startTime).toBeBetween(60, 69);
}); // }}}
