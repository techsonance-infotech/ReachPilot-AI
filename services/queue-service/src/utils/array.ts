export const splitIntoChunks = <T>(arr: T[], chunkSize: number) => {
    if (chunkSize <= 0) {
        throw new Error("Chunk size must be greater than 0");
    }

    const res = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
        const chunk = arr.slice(i, i + chunkSize);
        res.push(chunk);
    }
    return res;
};
