-- Storage RLS policies for the "media" bucket.
-- Default: public reads (bucket is public=true), authenticated writes.
-- Admin panel = logged-in users; only admins should ever be logged in,
-- so this is effectively an admin-only upload gate.

-- Enable RLS on the objects table (no-op if already enabled)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Public read: anyone can SELECT from media bucket (matches bucket=public true)
DROP POLICY IF EXISTS "media_public_select" ON storage.objects;
CREATE POLICY "media_public_select"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'media');

-- Authenticated insert: logged-in users can upload to the media bucket
DROP POLICY IF EXISTS "media_authenticated_insert" ON storage.objects;
CREATE POLICY "media_authenticated_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'media');

-- Authenticated update: allow re-uploading / metadata changes
DROP POLICY IF EXISTS "media_authenticated_update" ON storage.objects;
CREATE POLICY "media_authenticated_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'media')
  WITH CHECK (bucket_id = 'media');

-- Authenticated delete: allow removing uploads from admin
DROP POLICY IF EXISTS "media_authenticated_delete" ON storage.objects;
CREATE POLICY "media_authenticated_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'media');
