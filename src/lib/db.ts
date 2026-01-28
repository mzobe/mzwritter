import Database from "better-sqlite3";
import { Kysely, SqliteDialect } from "kysely";

// Raw connection for direct access if needed (e.g. in drive-service)
export const sqlite = new Database("auth.db");

// Kysely instance for Better Auth
export const db = new Kysely<any>({
    dialect: new SqliteDialect({
        database: sqlite,
    }),
});
