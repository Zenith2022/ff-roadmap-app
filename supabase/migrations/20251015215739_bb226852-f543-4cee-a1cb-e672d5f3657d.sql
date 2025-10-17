-- Add icon field to initiatives table
ALTER TABLE public.initiatives 
ADD COLUMN icon text;

-- Add icon field to sub_initiatives table
ALTER TABLE public.sub_initiatives 
ADD COLUMN icon text;