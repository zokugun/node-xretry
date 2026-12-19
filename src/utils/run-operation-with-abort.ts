import type { MaybePromise } from '@zokugun/ts-type-lite';

type AbortOutcome<T> = { aborted: true } | { aborted: false; value: T };

export async function runOperationWithAbort<T>(operation: (signal?: AbortSignal) => MaybePromise<T>, signal: AbortSignal | undefined): Promise<AbortOutcome<T>> {
	if(!signal) {
		return {
			aborted: false,
			value: await operation(signal),
		}
	}

	if(signal.aborted) {
		return { aborted: true };
	}

	let onAbort: (() => void) | undefined;

	const aborted = new Promise<AbortOutcome<T>>((resolve) => {
		onAbort = () => {
			onAbort = undefined;

			resolve({ aborted: true });
		};

		signal.addEventListener('abort', onAbort, { once: true });
	});

	const outcome = await Promise.race([
		Promise.resolve(operation(signal)).then((value) => ({ aborted: false, value })),
		aborted,
	]);

	if(onAbort) {
		signal.removeEventListener('abort', onAbort);
	}

	return outcome;
}
