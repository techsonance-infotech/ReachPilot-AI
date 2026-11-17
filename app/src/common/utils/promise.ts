export async function executeAll<T extends unknown, Result>(
    obj: Array<T>,
    fn: (item: T, index: number) => Promise<Result>,
) {
    return Promise.all(
        obj.map(
            async (item, index) =>
                new Promise<Result>((resolve, reject) => {
                    fn(item, index).then(resolve).catch(reject);
                }),
        ),
    );
}

export async function executeAllSettled<T extends unknown, Result>(
    obj: Array<T>,
    fn: (item: T) => Promise<Result>,
) {
    return Promise.allSettled(
        obj.map(
            async (item) =>
                new Promise<Result>((resolve, reject) => {
                    fn(item).then(resolve).catch(reject);
                }),
        ),
    );
}

export async function wait(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function waitRandom(minMs: number, maxMs: number) {
    return wait(Math.random() * minMs + (maxMs - minMs));
}
