-- Create table for bypassing email verification
CREATE TABLE IF NOT EXISTS bypass_email_verification (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    reason TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_bypass_email_verification_email ON bypass_email_verification(email);
CREATE INDEX IF NOT EXISTS idx_bypass_email_verification_created_at ON bypass_email_verification(created_at);

-- Disable RLS since we use service client access with application-level super admin checks
ALTER TABLE bypass_email_verification DISABLE ROW LEVEL SECURITY;

-- Add trigger for updated_at
CREATE OR REPLACE FUNCTION update_bypass_email_verification_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_bypass_email_verification_updated_at
    BEFORE UPDATE ON bypass_email_verification
    FOR EACH ROW
    EXECUTE FUNCTION update_bypass_email_verification_updated_at();

-- Add comments
COMMENT ON TABLE bypass_email_verification IS 'Emails that should bypass MillionVerifier validation. Access controlled by application-level super admin checks.';
COMMENT ON COLUMN bypass_email_verification.email IS 'Email address to bypass verification';
COMMENT ON COLUMN bypass_email_verification.reason IS 'Reason for bypassing verification';
COMMENT ON COLUMN bypass_email_verification.created_by IS 'User who added this bypass'; 