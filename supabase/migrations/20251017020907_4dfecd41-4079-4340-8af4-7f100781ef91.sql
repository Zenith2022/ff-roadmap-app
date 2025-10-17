-- Add logo fields to swimlanes table
ALTER TABLE public.swimlanes 
ADD COLUMN logo_url TEXT,
ADD COLUMN logo_size TEXT DEFAULT 'medium';

-- Create storage bucket for swimlane logos
INSERT INTO storage.buckets (id, name, public) 
VALUES ('swimlane-logos', 'swimlane-logos', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for swimlane logos
CREATE POLICY "Users can view swimlane logos"
ON storage.objects FOR SELECT
USING (bucket_id = 'swimlane-logos');

CREATE POLICY "Users can upload their own swimlane logos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'swimlane-logos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own swimlane logos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'swimlane-logos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own swimlane logos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'swimlane-logos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);