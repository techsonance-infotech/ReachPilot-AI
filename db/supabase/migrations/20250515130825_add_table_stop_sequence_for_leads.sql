create table "public"."stop_sequence_for_leads" (
    "id" uuid not null default gen_random_uuid(),
    "workspace_id" uuid not null default gen_random_uuid(),
    "campaign_id" uuid not null default gen_random_uuid(),
    "email" text,
    "created_at" timestamp with time zone not null default now()
);


alter table "public"."stop_sequence_for_leads" enable row level security;

CREATE UNIQUE INDEX stop_sequence_for_leads_pkey ON public.stop_sequence_for_leads USING btree (id);

alter table "public"."stop_sequence_for_leads" add constraint "stop_sequence_for_leads_pkey" PRIMARY KEY using index "stop_sequence_for_leads_pkey";

-- Add a unique constraint for campaign_id and email on stop_sequence_for_leads table
CREATE UNIQUE INDEX stop_sequence_for_leads_campaign_email_idx ON public.stop_sequence_for_leads (campaign_id, email);

ALTER TABLE "public"."stop_sequence_for_leads" 
ADD CONSTRAINT "stop_sequence_for_leads_campaign_email_unique" 
UNIQUE USING INDEX stop_sequence_for_leads_campaign_email_idx; 

alter table "public"."stop_sequence_for_leads" add constraint "stop_sequence_for_leads_campaign_id_fkey" FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE not valid;

alter table "public"."stop_sequence_for_leads" validate constraint "stop_sequence_for_leads_campaign_id_fkey";

alter table "public"."stop_sequence_for_leads" add constraint "stop_sequence_for_leads_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."stop_sequence_for_leads" validate constraint "stop_sequence_for_leads_workspace_id_fkey";

grant delete on table "public"."stop_sequence_for_leads" to "anon";

grant insert on table "public"."stop_sequence_for_leads" to "anon";

grant references on table "public"."stop_sequence_for_leads" to "anon";

grant select on table "public"."stop_sequence_for_leads" to "anon";

grant trigger on table "public"."stop_sequence_for_leads" to "anon";

grant truncate on table "public"."stop_sequence_for_leads" to "anon";

grant update on table "public"."stop_sequence_for_leads" to "anon";

grant delete on table "public"."stop_sequence_for_leads" to "authenticated";

grant insert on table "public"."stop_sequence_for_leads" to "authenticated";

grant references on table "public"."stop_sequence_for_leads" to "authenticated";

grant select on table "public"."stop_sequence_for_leads" to "authenticated";

grant trigger on table "public"."stop_sequence_for_leads" to "authenticated";

grant truncate on table "public"."stop_sequence_for_leads" to "authenticated";

grant update on table "public"."stop_sequence_for_leads" to "authenticated";

grant delete on table "public"."stop_sequence_for_leads" to "service_role";

grant insert on table "public"."stop_sequence_for_leads" to "service_role";

grant references on table "public"."stop_sequence_for_leads" to "service_role";

grant select on table "public"."stop_sequence_for_leads" to "service_role";

grant trigger on table "public"."stop_sequence_for_leads" to "service_role";

grant truncate on table "public"."stop_sequence_for_leads" to "service_role";

grant update on table "public"."stop_sequence_for_leads" to "service_role";


