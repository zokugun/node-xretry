import { err } from '@zokugun/xtry';
import { expect, it } from 'vitest';
import { xretry } from '../src/xretry.js';

it('default', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 100,
		retries: 3,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[exhausted] failed');
	expect(Date.now() - startTime).toBeBetween(300, 400);
}); // }}}

it('custom-10', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 50,
		retries: 3,
		calculateDelay: ({ tick }, { min }) => tick * min,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[exhausted] failed');
	expect(Date.now() - startTime).toBeBetween(300, 350);
}); // }}}

it('custom-20', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 100,
		retries: 3,
		calculateDelay: ({ tick }, { min }) => tick * min,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[exhausted] failed');
	expect(Date.now() - startTime).toBeBetween(600, 700);
}); // }}}
