export function setAbortableTimeout(callback: (...args: unknown[]) => unknown | void, delay: number, drift: number, unref: boolean, signal: AbortSignal | undefined) {
	if(signal) {
		const begin = performance.now();

		const timer = setInterval(() => {
			if(signal.aborted || (performance.now() - begin) >= delay) {
				clearInterval(timer);

				callback();
			}
		}, Math.min(drift, Math.max(1, Math.floor(delay / 3))));

		if(unref) {
			timer.unref();
		}
	}
	else {
		const timer = setTimeout(callback, delay);

		if(unref) {
			timer.unref();
		}
	}
}
