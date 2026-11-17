create table "public"."suppression_settings" (
    "id" uuid not null default gen_random_uuid(),
    "workspace_id" uuid not null,
    "campaign_id" uuid,
    "is_workspace_level" boolean not null default false,
    "suppressed_lists" text[] not null default '{}',
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
);

CREATE UNIQUE INDEX suppression_settings_pkey ON public.suppression_settings USING btree (id);

CREATE INDEX idx_suppression_settings_workspace_id ON public.suppression_settings USING btree (workspace_id);
CREATE INDEX idx_suppression_settings_campaign_id ON public.suppression_settings USING btree (campaign_id);
CREATE UNIQUE INDEX idx_workspace_level_settings ON public.suppression_settings USING btree (workspace_id) WHERE (is_workspace_level = true);

alter table "public"."suppression_settings" add constraint "suppression_settings_pkey" PRIMARY KEY using index "suppression_settings_pkey";

alter table "public"."suppression_settings" add constraint "suppression_settings_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;
alter table "public"."suppression_settings" validate constraint "suppression_settings_workspace_id_fkey";

alter table "public"."suppression_settings" add constraint "suppression_settings_campaign_id_fkey" FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE not valid;
alter table "public"."suppression_settings" validate constraint "suppression_settings_campaign_id_fkey";

-- Add a trigger to automatically update the updated_at column
CREATE OR REPLACE FUNCTION update_suppression_settings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_suppression_settings_updated_at
BEFORE UPDATE ON public.suppression_settings
FOR EACH ROW
EXECUTE FUNCTION update_suppression_settings_updated_at();

-- Grant permissions
grant delete on table "public"."suppression_settings" to "anon";
grant insert on table "public"."suppression_settings" to "anon";
grant references on table "public"."suppression_settings" to "anon";
grant select on table "public"."suppression_settings" to "anon";
grant trigger on table "public"."suppression_settings" to "anon";
grant truncate on table "public"."suppression_settings" to "anon";
grant update on table "public"."suppression_settings" to "anon";

grant delete on table "public"."suppression_settings" to "authenticated";
grant insert on table "public"."suppression_settings" to "authenticated";
grant references on table "public"."suppression_settings" to "authenticated";
grant select on table "public"."suppression_settings" to "authenticated";
grant trigger on table "public"."suppression_settings" to "authenticated";
grant truncate on table "public"."suppression_settings" to "authenticated";
grant update on table "public"."suppression_settings" to "authenticated";

grant delete on table "public"."suppression_settings" to "service_role";
grant insert on table "public"."suppression_settings" to "service_role";
grant references on table "public"."suppression_settings" to "service_role";
grant select on table "public"."suppression_settings" to "service_role";
grant trigger on table "public"."suppression_settings" to "service_role";
grant truncate on table "public"."suppression_settings" to "service_role";
grant update on table "public"."suppression_settings" to "service_role"; 