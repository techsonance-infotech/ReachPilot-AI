-- Add 'Has ESG' to contact_do_not_send_reason enum
ALTER TYPE contact_do_not_send_reason ADD VALUE IF NOT EXISTS 'Has ESG';
