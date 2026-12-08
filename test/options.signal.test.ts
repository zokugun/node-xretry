import { err } from '@zokugun/xtry';
import { expect, it } from 'vitest';

import { xretry } from '../src/xretry.js';
import { sleep } from './utils/sleep.js';

it('abort-initial', async () => { // {{{
	const controller = new AbortController();

	controller.abort();

	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 20,
		retries: 3,
		signal: controller.signal,
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[aborted]');
	expect(Date.now() - startTime).toBeLessThan(50);
}); // }}}

it('abort-op-0', async () => { // {{{
	const controller = new AbortController();

	const startTime = Date.now();

	const fetch = xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 100,
		retries: 3,
		signal: controller.signal,
	});

	await sleep(100);

	controller.abort();

	const result = await fetch;

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[aborted] failed');
	expect(Date.now() - startTime).toBeBetween(90, 150);
}); // }}}

it('abort-op-5000', async () => { // {{{
	const controller = new AbortController();

	const startTime = Date.now();

	const fetch = xretry(async () => {
		await sleep(5000);

		return err('failed');
	}, {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 100,
		retries: 3,
		signal: controller.signal,
	});

	await sleep(100);

	controller.abort();

	const result = await fetch;

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[aborted] This operation was aborted');
	expect(Date.now() - startTime).toBeBetween(90, 150);
}); // }}}
