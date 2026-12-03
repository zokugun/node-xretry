import { expect, it } from 'vitest';
import { calculateDelay } from '../src/utils/calculate-delay.js';

it('0-0-200-i', async () => { // {{{
	expect(calculateDelay(1, { factor: 0, jitter: 0, min: 200, max: Number.POSITIVE_INFINITY })).to.eql(200);
	expect(calculateDelay(2, { factor: 0, jitter: 0, min: 200, max: Number.POSITIVE_INFINITY })).to.eql(200);
	expect(calculateDelay(3, { factor: 0, jitter: 0, min: 200, max: Number.POSITIVE_INFINITY })).to.eql(200);
}); // }}}

it('1-0-200-i', async () => { // {{{
	expect(calculateDelay(1, { factor: 1, jitter: 0, min: 200, max: Number.POSITIVE_INFINITY })).to.eql(200);
	expect(calculateDelay(2, { factor: 1, jitter: 0, min: 200, max: Number.POSITIVE_INFINITY })).to.eql(200);
	expect(calculateDelay(3, { factor: 1, jitter: 0, min: 200, max: Number.POSITIVE_INFINITY })).to.eql(200);
}); // }}}

it('2-0-200-i', async () => { // {{{
	expect(calculateDelay(1, { factor: 2, jitter: 0, min: 200, max: Number.POSITIVE_INFINITY })).to.eql(200);
	expect(calculateDelay(2, { factor: 2, jitter: 0, min: 200, max: Number.POSITIVE_INFINITY })).to.eql(400);
	expect(calculateDelay(3, { factor: 2, jitter: 0, min: 200, max: Number.POSITIVE_INFINITY })).to.eql(800);
}); // }}}

it('0-10-200-i', async () => { // {{{
	expect(calculateDelay(1, { factor: 0, jitter: 10, min: 200, max: Number.POSITIVE_INFINITY })).toBeBetween(200, 210);
	expect(calculateDelay(2, { factor: 0, jitter: 10, min: 200, max: Number.POSITIVE_INFINITY })).toBeBetween(190, 210);
	expect(calculateDelay(3, { factor: 0, jitter: 10, min: 200, max: Number.POSITIVE_INFINITY })).toBeBetween(190, 210);
}); // }}}

it('2-20-200-i', async () => { // {{{
	expect(calculateDelay(1, { factor: 2, jitter: 20, min: 200, max: Number.POSITIVE_INFINITY })).toBeBetween(200, 220);
	expect(calculateDelay(2, { factor: 2, jitter: 20, min: 200, max: Number.POSITIVE_INFINITY })).toBeBetween(380, 420);
	expect(calculateDelay(3, { factor: 2, jitter: 20, min: 200, max: Number.POSITIVE_INFINITY })).toBeBetween(780, 820);
}); // }}}

it('3-0-1k-i', async () => { // {{{
	expect(calculateDelay(1, { factor: 3, jitter: 0, min: 1000, max: Number.POSITIVE_INFINITY })).to.eql(1000);
	expect(calculateDelay(2, { factor: 3, jitter: 0, min: 1000, max: Number.POSITIVE_INFINITY })).to.eql(3000);
	expect(calculateDelay(3, { factor: 3, jitter: 0, min: 1000, max: Number.POSITIVE_INFINITY })).to.eql(9000);
}); // }}}

it('3-0-1k-5k', async () => { // {{{
	expect(calculateDelay(1, { factor: 3, jitter: 0, min: 1000, max: 5000 })).to.eql(1000);
	expect(calculateDelay(2, { factor: 3, jitter: 0, min: 1000, max: 5000 })).to.eql(3000);
	expect(calculateDelay(3, { factor: 3, jitter: 0, min: 1000, max: 5000 })).to.eql(5000);
}); // }}}

it('3-300-1k-5k', async () => { // {{{
	expect(calculateDelay(1, { factor: 3, jitter: 300, min: 1000, max: 5000 })).toBeBetween(1000, 1300);
	expect(calculateDelay(2, { factor: 3, jitter: 300, min: 1000, max: 5000 })).toBeBetween(2700, 3300);
	expect(calculateDelay(3, { factor: 3, jitter: 300, min: 1000, max: 5000 })).toBeBetween(4700, 5000);
}); // }}}
