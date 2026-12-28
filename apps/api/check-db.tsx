import { db } from "./src/prisma/db.js";

async function main() {
    try {
        const query = db.raw.sql`SELECT 1 as ok`.returnsRow({ ok: 'pg/int4@1' }).build()
        console.log(await db.query(query));
    } finally {
        await db.close()
    }

}
main().catch(console.error);