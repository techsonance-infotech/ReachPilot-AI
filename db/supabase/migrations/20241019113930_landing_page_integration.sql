ALTER TABLE public_video_landing_details
ADD CONSTRAINT unique_email_video_url UNIQUE (email_video_url);

ALTER TABLE public.public_video_landing_details
    ALTER COLUMN background_color TYPE text,
    ALTER COLUMN primary_button_color TYPE text,
    ALTER COLUMN logo_image TYPE text,
    ALTER COLUMN hero_banner_image TYPE text,
    ALTER COLUMN embed_url TYPE text,
    ALTER COLUMN call_to_action_text TYPE text,
    ALTER COLUMN call_to_action_url TYPE text,
    ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP,
    ALTER COLUMN updated_at SET DEFAULT CURRENT_TIMESTAMP;