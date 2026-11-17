-- Create table for storing workspace column preferences
CREATE TABLE IF NOT EXISTS "public"."workspace_column_preferences" (
    "id" uuid DEFAULT gen_random_uuid() NOT NULL,
    "workspace_id" uuid NOT NULL,
    "table_name" varchar(100) NOT NULL, -- e.g., 'crm_accounts', 'crm_leads'
    "column_settings" jsonb NOT NULL DEFAULT '{}', -- stores which columns are visible/hidden
    "created_at" timestamp with time zone DEFAULT now() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "workspace_column_preferences_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "workspace_column_preferences_workspace_table_unique" UNIQUE ("workspace_id", "table_name")
);

-- Add foreign key constraint
ALTER TABLE "public"."workspace_column_preferences" 
ADD CONSTRAINT "workspace_column_preferences_workspace_id_fkey" 
FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE;

-- Add indexes for performance
CREATE INDEX "idx_workspace_column_preferences_workspace" 
ON "public"."workspace_column_preferences" ("workspace_id");

CREATE INDEX "idx_workspace_column_preferences_table_name" 
ON "public"."workspace_column_preferences" ("table_name");

-- Enable RLS
ALTER TABLE "public"."workspace_column_preferences" ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (workspace-level access)
CREATE POLICY "Users can view column preferences for their workspace" 
ON "public"."workspace_column_preferences" 
FOR SELECT 
USING (
  workspace_id IN (
    SELECT workspace_id 
    FROM workspace_users 
    WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can insert column preferences for their workspace" 
ON "public"."workspace_column_preferences" 
FOR INSERT 
WITH CHECK (
  workspace_id IN (
    SELECT workspace_id 
    FROM workspace_users 
    WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can update column preferences for their workspace" 
ON "public"."workspace_column_preferences" 
FOR UPDATE 
USING (
  workspace_id IN (
    SELECT workspace_id 
    FROM workspace_users 
    WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete column preferences for their workspace" 
ON "public"."workspace_column_preferences" 
FOR DELETE 
USING (
  workspace_id IN (
    SELECT workspace_id 
    FROM workspace_users 
    WHERE user_id = auth.uid()
  )
);

-- Add trigger to automatically update the updated_at column
CREATE OR REPLACE FUNCTION update_workspace_column_preferences_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_workspace_column_preferences_updated_at
BEFORE UPDATE ON "public"."workspace_column_preferences"
FOR EACH ROW
EXECUTE FUNCTION update_workspace_column_preferences_updated_at(); 