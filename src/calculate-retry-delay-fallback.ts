import { type CalculateDelayOptions } from '#/types.js';

export function calculateRetryDelayFallback(tick: number, { factor, jitter, max, min }: CalculateDelayOptions): number {
	if(max === 0) {
		return 0;
	}

	let delay = min;

	if(factor > 0) {
		delay *= factor ** (tick - 1);
	}

	if(jitter > 0) {
		delay += Math.random() * jitter * (Math.random() > 0.5 ? 1 : -1);
	}

	if(delay < min) {
		return min;
	}
	else if(delay > max) {
		return max;
	}
	else {
		return Math.round(delay);
	}
}
