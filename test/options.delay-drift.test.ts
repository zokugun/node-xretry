import { err } from '@zokugun/xtry';
import { expect, it } from 'vitest';
import { xretry } from '../src/xretry.js';
import { sleep } from './utils/sleep.js';

it('30-default-10', async () => { // {{{
	const controller = new AbortController();

	const startTime = Date.now();

	const fetch = xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 30,
		retries: 3,
		signal: controller.signal,
	});

	await sleep(35);

	controller.abort();

	const result = await fetch;

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[aborted] failed');
	expect(Date.now() - startTime).toBeBetween(40, 49);
}); // }}}

it('30-1', async () => { // {{{
	const controller = new AbortController();

	const startTime = Date.now();

	const fetch = xretry(() => err('failed'), {
		delayDrift: 1,
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 30,
		retries: 3,
		signal: controller.signal,
	});

	await sleep(35);

	controller.abort();

	const result = await fetch;

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[aborted] failed');
	expect(Date.now() - startTime).toBeBetween(35, 39);
}); // }}}

it('100-50', async () => { // {{{
	const controller = new AbortController();

	const startTime = Date.now();

	const fetch = xretry(() => err('failed'), {
		delayDrift: 50,
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 100,
		retries: 3,
		signal: controller.signal,
	});

	await sleep(35);

	controller.abort();

	const result = await fetch;

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[aborted] failed');
	expect(Date.now() - startTime).toBeBetween(65, 70);
}); // }}}

it('120-50', async () => { // {{{
	const controller = new AbortController();

	const startTime = Date.now();

	const fetch = xretry(() => err('failed'), {
		delayDrift: 50,
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 120,
		retries: 3,
		signal: controller.signal,
	});

	await sleep(35);

	controller.abort();

	const result = await fetch;

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[aborted] failed');
	expect(Date.now() - startTime).toBeBetween(39, 44);
}); // }}}
