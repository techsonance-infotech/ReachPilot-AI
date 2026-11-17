import config from "@/config";
import knex from "knex";

const pg = knex({
    client: "pg",
    connection: config.db.URL,
    searchPath: ["public"],
    pool: {
        min: 0,
        max: 10,
    },
});

export default pg;

export const batchUpdate = async (
    table: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    collection: Record<string, any>[],
    identifierColumn = "id",
) => {
    if (collection.length === 0) {
        return;
    }

    // Process completely sequentially to avoid transaction race conditions
    return await pg.transaction(async (trx) => {
        for (const tuple of collection) {
            await trx(table)
                .where(identifierColumn, tuple[identifierColumn])
                .update(tuple);
        }
    });
};
