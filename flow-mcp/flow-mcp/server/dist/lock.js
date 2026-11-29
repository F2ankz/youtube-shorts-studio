/**
 * Single-browser mutex. Every operation that drives the shared Flow tab must
 * run inside withFlowLock so a background episode and an interactive tool call
 * never type into the same prompt editor at the same time.
 */
let tail = Promise.resolve();
export function withFlowLock(task) {
    const run = tail.then(task, task);
    tail = run.catch(() => undefined);
    return run;
}
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
