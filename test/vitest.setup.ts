import { isNumberLike } from '@zokugun/is-it-type';
import { expect, type MatcherResult } from 'vitest';

declare module 'vitest' {
	// eslint-disable-next-line @typescript-eslint/consistent-type-definitions
	interface Assertion<T = any> {
		toBeBetween(min: number | bigint, max: number | bigint): void;
	}
}

expect.extend({
	toBeBetween(actual: unknown, min: number | bigint, max: number | bigint): MatcherResult {
		if(!isNumberLike(actual) || !isNumberLike(min) || !isNumberLike(min)) {
			return {
				pass: false,
				message: () => 'Expected all values to be numbers',
			};
		}

		const pass = (actual as number) >= min && (actual as number) <= max;
		return {
			pass,
			message: () => `${pass ? 'Expected' : 'Did not expect'} ${actual as number} to be between ${min} and ${max}`,
		};
	},
});
