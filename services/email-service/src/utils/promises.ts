export function wait(seconds: number) {
    return new Promise((resolve) => {
        return setTimeout(resolve, seconds * 1000);
    });
}
