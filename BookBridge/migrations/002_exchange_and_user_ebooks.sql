ALTER TABLE ebooks ADD COLUMN IF NOT EXISTS owner_id uuid;
ALTER TABLE ebooks ADD COLUMN IF NOT EXISTS sharing_mode text NOT NULL DEFAULT 'read_online';
ALTER TABLE ebooks ADD COLUMN IF NOT EXISTS available boolean NOT NULL DEFAULT true;

ALTER TABLE book_requests ADD COLUMN IF NOT EXISTS handover_location text DEFAULT '';
ALTER TABLE book_requests ADD COLUMN IF NOT EXISTS handover_at timestamptz;
ALTER TABLE book_requests ADD COLUMN IF NOT EXISTS exchange_otp text DEFAULT '';

CREATE TABLE IF NOT EXISTS ebook_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ebook_id uuid NOT NULL REFERENCES ebooks(id) ON DELETE CASCADE,
  requester_id uuid NOT NULL,
  owner_id uuid NOT NULL,
  message text DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);