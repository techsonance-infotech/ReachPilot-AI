-- Migration to add status type enum and update the status column in subscriptions table

-- Step 1: Create the enum type
CREATE TYPE status_enum AS ENUM ('active', 'cancelled', 'paused', 'expired', 'upgrade', 'downgrade');

-- Step 2: Temporarily add a new column with the enum type
ALTER TABLE subscriptions ADD COLUMN status_new status_enum;

-- Step 3: Update the new column based on the existing status
UPDATE subscriptions
SET status_new = CASE
    WHEN status = 'active' THEN 'active'::status_enum
    WHEN status = 'cancelled' THEN 'cancelled'::status_enum
    WHEN status = 'paused' THEN 'paused'::status_enum
    WHEN status = 'expired' THEN 'expired'::status_enum
    WHEN status = 'upgrade' THEN 'upgrade'::status_enum
    WHEN status = 'downgrade' THEN 'downgrade'::status_enum
    ELSE 'active'::status_enum -- Default value if none of the above match
END;

-- Step 4: Drop the old status column
ALTER TABLE subscriptions DROP COLUMN status;

-- Step 5: Rename the new column to status
ALTER TABLE subscriptions RENAME COLUMN status_new TO status;

-- Step 6: Set the default value for the status column
ALTER TABLE subscriptions
    ALTER COLUMN status SET DEFAULT 'active'::status_enum;

-- Step 7: Add NOT NULL constraint to the status column
ALTER TABLE subscriptions
    ALTER COLUMN status SET NOT NULL;
