ALTER TABLE ebooks ALTER COLUMN owner_id TYPE text USING owner_id::text;
ALTER TABLE ebook_requests ALTER COLUMN requester_id TYPE text USING requester_id::text;
ALTER TABLE ebook_requests ALTER COLUMN owner_id TYPE text USING owner_id::text;