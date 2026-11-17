-- Update custom_domain_status enum to include 'verified'
ALTER TYPE custom_domain_status ADD VALUE IF NOT EXISTS 'verified'; 