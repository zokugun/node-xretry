import { err } from '@zokugun/xtry';
import { expect, it } from 'vitest';
import { xretry } from '../src/xretry.js';

it('retries-0', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 100,
		retries: 0,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[exhausted] failed');
	expect(Date.now() - startTime).toBeBetween(0, 50);
}); // }}}

it('retries-1', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 100,
		retries: 1,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[exhausted] failed');
	expect(Date.now() - startTime).toBeBetween(50, 150);
}); // }}}

it('retries-3', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 100,
		retries: 3,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[exhausted] failed');
	expect(Date.now() - startTime).toBeBetween(250, 350);
}); // }}}

it('retries-5', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 100,
		retries: 5,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[exhausted] failed');
	expect(Date.now() - startTime).toBeBetween(450, 550);
}); // }}}

it('maxDelay-0', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 100,
		maxDelay: 0,
		retries: 1,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[exhausted] failed');
	expect(Date.now() - startTime).toBeBetween(50, 150);
}); // }}}
