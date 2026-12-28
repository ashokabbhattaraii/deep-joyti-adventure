import 'dotenv/config';
import { Pool } from 'pg';

/**
 * Idempotently applies all secondary performance indexes declared in
 * `src/prisma/contract.prisma` directly against PostgreSQL.
 * Safe to re-run on fresh or existing databases.
 */
const INDEX_STATEMENTS = [
  `CREATE INDEX IF NOT EXISTS "Session_userId_idx" ON "Session" ("userId")`,
  `CREATE INDEX IF NOT EXISTS "Session_expiresAt_idx" ON "Session" ("expiresAt")`,
  `CREATE INDEX IF NOT EXISTS "Destination_sortOrder_idx" ON "Destination" ("sortOrder")`,
  `ALTER TABLE "Tour" ADD COLUMN IF NOT EXISTS "status" text NOT NULL DEFAULT 'published'`,
  `CREATE INDEX IF NOT EXISTS "Tour_status_sortOrder_idx" ON "Tour" ("status", "sortOrder")`,
  `CREATE INDEX IF NOT EXISTS "Tour_category_sortOrder_idx" ON "Tour" ("category", "sortOrder")`,
  `CREATE INDEX IF NOT EXISTS "Tour_featured_sortOrder_idx" ON "Tour" ("featured", "sortOrder")`,
  `CREATE INDEX IF NOT EXISTS "Tour_sortOrder_idx" ON "Tour" ("sortOrder")`,
  `CREATE INDEX IF NOT EXISTS "Vehicle_sortOrder_idx" ON "Vehicle" ("sortOrder")`,
  `CREATE INDEX IF NOT EXISTS "Hotel_sortOrder_idx" ON "Hotel" ("sortOrder")`,
  `CREATE INDEX IF NOT EXISTS "Activity_sortOrder_idx" ON "Activity" ("sortOrder")`,
  `CREATE INDEX IF NOT EXISTS "GalleryItem_category_sortOrder_idx" ON "GalleryItem" ("category", "sortOrder")`,
  `CREATE INDEX IF NOT EXISTS "GalleryItem_sortOrder_idx" ON "GalleryItem" ("sortOrder")`,
  `ALTER TABLE "Testimonial" ADD COLUMN IF NOT EXISTS "rating" integer NOT NULL DEFAULT 5`,
  `ALTER TABLE "Testimonial" ADD COLUMN IF NOT EXISTS "status" text NOT NULL DEFAULT 'approved'`,
  `ALTER TABLE "Testimonial" ADD COLUMN IF NOT EXISTS "pinned" boolean NOT NULL DEFAULT false`,
  `CREATE INDEX IF NOT EXISTS "Testimonial_status_sortOrder_idx" ON "Testimonial" ("status", "sortOrder")`,
  `CREATE INDEX IF NOT EXISTS "Testimonial_sortOrder_idx" ON "Testimonial" ("sortOrder")`,
  `CREATE INDEX IF NOT EXISTS "Inquiry_status_createdAt_idx" ON "Inquiry" ("status", "createdAt")`,
  `CREATE INDEX IF NOT EXISTS "Inquiry_createdAt_idx" ON "Inquiry" ("createdAt")`,
];

async function main() {
  const url = process.env['DATABASE_URL'];
  if (!url) {
    console.error('Missing DATABASE_URL in environment or apps/api/.env');
    process.exit(1);
  }

  const pool = new Pool({ connectionString: url });
  try {
    for (const sql of INDEX_STATEMENTS) {
      await pool.query(sql);
    }
    console.log(`Applied ${INDEX_STATEMENTS.length} PostgreSQL indexes.`);
  } finally {
    await pool.end();
  }
}

void main();
