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
	expect(result.error).to.eql('aborted');
	expect(Date.now() - startTime).toBeLessThan(10);
}); // }}}

it('abort-op-0', async () => { // {{{
	const controller = new AbortController();

	const startTime = Date.now();

	const fetch = xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 30,
		retries: 3,
		signal: controller.signal,
	});

	await sleep(40);

	controller.abort();

	const result = await fetch;

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[aborted] failed');
	expect(Date.now() - startTime).toBeBetween(40, 49);
}); // }}}

it('abort-op-50', async () => { // {{{
	const controller = new AbortController();

	const startTime = Date.now();

	const fetch = xretry(async () => {
		await sleep(50);

		return err('failed');
	}, {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 30,
		retries: 3,
		signal: controller.signal,
	});

	await sleep(40);

	controller.abort();

	const result = await fetch;

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[aborted] failed');
	expect(Date.now() - startTime).toBeBetween(50, 59);
}); // }}}
