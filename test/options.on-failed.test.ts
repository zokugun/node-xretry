import { err, OK } from '@zokugun/xtry';
import { expect, it } from 'vitest';
import { xretry } from '../src/xretry.js';

it('error-3', async () => { // {{{
	const startTime = Date.now();

	const result = await xretry(() => err('failed'), {
		delayFactor: 0,
		delayJitter: 0,
		minDelay: 20,
		retries: 3,
		onFailed: (error, context) => {
			expect(error).to.eql('failed');

			if(context.tick === 3) {
				return err(`tick: ${context.tick}`);
			}
			else {
				return OK;
			}
		},
	});

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('tick: 3');
	expect(Date.now() - startTime).toBeGreaterThan(60);
}); // }}}
