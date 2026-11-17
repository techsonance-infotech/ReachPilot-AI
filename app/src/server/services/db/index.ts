import config from "@/server/config";
import knex from "knex";

const pg = knex({
    client: "pg",
    connection: config.db.URL,
    searchPath: ["public"],
    pool: {
        min: 0,
        max: 2,
    },
});

export default pg;
