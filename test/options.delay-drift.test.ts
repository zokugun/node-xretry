import { err } from '@zokugun/xtry';
import { expect, it } from 'vitest';

import { xretry } from '../src/xretry.js';
import { sleep } from './utils/sleep.js';

it('300-default-10', async () => { // {{{
	const controller = new AbortController();

	const startTime = Date.now();

	const fetch = xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 300,
		retries: 3,
		signal: controller.signal,
	});

	await sleep(150);

	controller.abort();

	const result = await fetch;

	expect(result.fails).to.be.true;
	expect(result.error).to.contains('aborted');
	expect(Date.now() - startTime).toBeBetween(140, 200);
}); // }}}

it('300-200', async () => { // {{{
	const controller = new AbortController();

	const startTime = Date.now();

	const fetch = xretry(() => err('failed'), {
		delayDrift: 200,
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 300,
		retries: 3,
		signal: controller.signal,
	});

	await sleep(150);

	controller.abort();

	const result = await fetch;

	expect(result.fails).to.be.true;
	expect(result.error).to.contains('aborted');
	expect(Date.now() - startTime).toBeBetween(190, 250);
}); // }}}
