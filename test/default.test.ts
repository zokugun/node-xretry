import { err, YOK } from '@zokugun/xtry';
import { expect, it } from 'vitest';
import { xretry } from '../src/index.js';

it('success', async () => { // {{{
	const result = await xretry(() => YOK);

	expect(result.fails).to.be.false;
}); // }}}

it('fails', async () => { // {{{
	const result = await xretry(() => err('failed'));

	expect(result.fails).to.be.true;
	expect(result.error).to.eql('[exhausted] failed');
}); // }}}
