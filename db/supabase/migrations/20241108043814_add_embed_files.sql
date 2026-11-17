ALTER TABLE public.campaigns
ADD COLUMN IF NOT EXISTS embed_image_url VARCHAR(255);

ALTER TABLE public.campaigns
ADD COLUMN IF NOT EXISTS attach_file_url VARCHAR(255);

ALTER TABLE public.campaigns
ADD COLUMN IF NOT EXISTS embed_send_stage VARCHAR(50);

ALTER TABLE public.campaigns
ADD COLUMN IF NOT EXISTS attach_send_stage VARCHAR(50);