/*
# Add ContactResponse table (separate migration)

1. Purpose
   Splits the ContactResponse table out of the init_full_schema migration
   into its own migration so it can be tracked and managed independently.
   This table stores admin replies to contact form submissions.

2. New Tables
   - ContactResponse
     - id (text, primary key) — unique response identifier
     - contactId (text, not null) — FK to Contact table
     - message (text, not null) — the admin's reply message
     - adminName (text, nullable) — name of the admin who responded
     - createdAt (timestamp, default now) — when the response was created

3. Indexes
   - ContactResponse_contactId_idx — index on contactId for fast lookups

4. Foreign Keys
   - ContactResponse.contactId → Contact.id (ON DELETE CASCADE)

5. Security
   - RLS enabled on ContactResponse.
   - This is a single-tenant app (admin-managed, no public sign-in for this table).
   - Anon + authenticated can read responses (the public contact page shows admin replies).
   - Only authenticated users can insert/update/delete (admin operations).

6. Idempotency
   - Uses CREATE TABLE IF NOT EXISTS so re-running is safe.
   - Policies are dropped before re-creating.
*/

CREATE TABLE IF NOT EXISTS "ContactResponse" (
    "id" TEXT NOT NULL,
    "contactId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "adminName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ContactResponse_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ContactResponse_contactId_idx" ON "ContactResponse"("contactId");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'ContactResponse_contactId_fkey'
  ) THEN
    ALTER TABLE "ContactResponse"
      ADD CONSTRAINT "ContactResponse_contactId_fkey"
      FOREIGN KEY ("contactId") REFERENCES "Contact"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

ALTER TABLE "ContactResponse" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_contact_responses" ON "ContactResponse";
CREATE POLICY "anon_select_contact_responses"
  ON "ContactResponse" FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_contact_responses" ON "ContactResponse";
CREATE POLICY "auth_insert_contact_responses"
  ON "ContactResponse" FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_contact_responses" ON "ContactResponse";
CREATE POLICY "auth_update_contact_responses"
  ON "ContactResponse" FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_contact_responses" ON "ContactResponse";
CREATE POLICY "auth_delete_contact_responses"
  ON "ContactResponse" FOR DELETE
  TO authenticated USING (true);
