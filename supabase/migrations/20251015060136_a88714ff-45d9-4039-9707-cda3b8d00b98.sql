-- Create roadmaps table to store roadmap metadata
CREATE TABLE public.roadmaps (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'Strategic Roadmap',
  subtext text NOT NULL DEFAULT 'Business goals and initiatives',
  published boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.roadmaps ENABLE ROW LEVEL SECURITY;

-- Users can view their own roadmap
CREATE POLICY "Users can view their own roadmap"
ON public.roadmaps
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Authenticated users can view published roadmaps
CREATE POLICY "Authenticated users can view published roadmaps"
ON public.roadmaps
FOR SELECT
TO authenticated
USING (published = true);

-- Users can insert their own roadmap
CREATE POLICY "Users can create their own roadmap"
ON public.roadmaps
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can update their own roadmap
CREATE POLICY "Users can update their own roadmap"
ON public.roadmaps
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- Users can delete their own roadmap
CREATE POLICY "Users can delete their own roadmap"
ON public.roadmaps
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Update RLS policies for swimlanes to allow viewing published roadmaps
DROP POLICY IF EXISTS "Users can view their own swimlanes" ON public.swimlanes;
CREATE POLICY "Users can view their own swimlanes"
ON public.swimlanes
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id 
  OR EXISTS (
    SELECT 1 FROM public.roadmaps 
    WHERE roadmaps.user_id = swimlanes.user_id 
    AND roadmaps.published = true
  )
);

-- Update RLS policies for initiatives
DROP POLICY IF EXISTS "Users can view their own initiatives" ON public.initiatives;
CREATE POLICY "Users can view their own initiatives"
ON public.initiatives
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id 
  OR EXISTS (
    SELECT 1 FROM public.roadmaps 
    WHERE roadmaps.user_id = initiatives.user_id 
    AND roadmaps.published = true
  )
);

-- Update RLS policies for sub_initiatives
DROP POLICY IF EXISTS "Users can view their own sub-initiatives" ON public.sub_initiatives;
CREATE POLICY "Users can view their own sub-initiatives"
ON public.sub_initiatives
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id 
  OR EXISTS (
    SELECT 1 FROM public.roadmaps 
    WHERE roadmaps.user_id = sub_initiatives.user_id 
    AND roadmaps.published = true
  )
);

-- Add trigger for updated_at
CREATE TRIGGER update_roadmaps_updated_at
BEFORE UPDATE ON public.roadmaps
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();