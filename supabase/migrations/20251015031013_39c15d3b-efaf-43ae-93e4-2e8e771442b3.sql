-- Add notes column to initiatives table
ALTER TABLE public.initiatives 
ADD COLUMN notes TEXT;

-- Add notes column to sub_initiatives table
ALTER TABLE public.sub_initiatives 
ADD COLUMN notes TEXT;