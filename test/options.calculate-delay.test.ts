import { err } from '@zokugun/xtry';
import { expect, it } from 'vitest';
import { xretry } from '../src/xretry.js';

it('default', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 20,
		retries: 3,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[exhausted] failed');
	expect(Date.now() - startTime).toBeBetween(60, 79);
}); // }}}

it('custom-10', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 10,
		retries: 3,
		calculateDelay: (tick, { min }) => tick * min,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[exhausted] failed');
	expect(Date.now() - startTime).toBeBetween(60, 69);
}); // }}}

it('custom-20', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 20,
		retries: 3,
		calculateDelay: (tick, { min }) => tick * min,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[exhausted] failed');
	expect(Date.now() - startTime).toBeBetween(120, 139);
}); // }}}
