-- Make crm_user_id column nullable
ALTER TABLE crm_notes ALTER COLUMN crm_user_id DROP NOT NULL;
