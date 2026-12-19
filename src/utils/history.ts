import type { RetryIntent } from '#/types.js';

export class History<E> extends Array<RetryIntent<E>> {
	public count(cause?: string): number {
		if(cause) {
			return this.filter((indent) => indent.cause === cause).length;
		}
		else {
			return this.length;
		}
	}

	public last(): RetryIntent<E> | undefined {
		return this.at(-1);
	}
}
