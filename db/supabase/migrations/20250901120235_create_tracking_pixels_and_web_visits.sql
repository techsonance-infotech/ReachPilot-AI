-- Create tracking pixels, web visits, and visitor contacts tables

create table "public"."tracking_pixels" (
    "id" uuid not null default gen_random_uuid(),
    "workspace_id" uuid not null references workspaces(id) on delete cascade,
    "name" text not null,
    "token" uuid not null default gen_random_uuid(),
    "visitor_list_id" uuid references lists(id) on delete set null,
    "allowed_domains" text[] default '{}',
    "active" boolean not null default true,
    "created_at" timestamp with time zone not null default now(),
    "updated_at" timestamp with time zone not null default now(),
    unique(token),
    primary key (id)
);

alter table "public"."tracking_pixels" enable row level security;

create index idx_tracking_pixels_workspace_id on public.tracking_pixels(workspace_id);
create unique index uniq_tracking_pixels_workspace on public.tracking_pixels(workspace_id);
-- RLS policies for tracking_pixels
create policy "Users can view tracking pixels in their workspace" on tracking_pixels
    for select
    using (
        workspace_id in (
            select workspace_id from workspace_users where user_id = auth.uid()
        )
    );

create policy "Users can create tracking pixels in their workspace" on tracking_pixels
    for insert
    with check (
        workspace_id in (
            select workspace_id from workspace_users where user_id = auth.uid()
        )
    );

create policy "Users can update tracking pixels in their workspace" on tracking_pixels
    for update
    using (
        workspace_id in (
            select workspace_id from workspace_users where user_id = auth.uid()
        )
    )
    with check (
        workspace_id in (
            select workspace_id from workspace_users where user_id = auth.uid()
        )
    );

create policy "Users can delete tracking pixels in their workspace" on tracking_pixels
    for delete
    using (
        workspace_id in (
            select workspace_id from workspace_users where user_id = auth.uid()
        )
    );
-- Minimal visit storage for attribution/debugging
create table "public"."web_visits" (
    "id" uuid not null default gen_random_uuid(),
    "workspace_id" uuid not null references workspaces(id) on delete cascade,
    "tracking_pixel_id" uuid references tracking_pixels(id) on delete set null,
    "session_id" text,
    "domain" text,
    "path" text,
    "search" text,
    "referrer" text,
    "page_title" text,
    "user_agent" text,
    "timezone" text,
    "screen_size" text,
    "viewport_size" text,
    "scroll_depth" integer,
    "idle_time" integer,
    "click_events" jsonb,
    "mouse_path" jsonb,
    "utm" jsonb,
    "hem" jsonb,
    "form_data" jsonb,
    "time_on_page_secs" numeric,
    "remote_ip" inet,
    "created_at" timestamp with time zone not null default now(),
    primary key (id)
);

alter table "public"."web_visits" enable row level security;

create index idx_web_visits_workspace_id on public.web_visits(workspace_id);
create index idx_web_visits_tracking_pixel_id on public.web_visits(tracking_pixel_id);
create index idx_web_visits_session on public.web_visits(session_id);

-- Allow viewing web_visits within workspace
create policy "Users can view web visits in their workspace" on web_visits
    for select
    using (
        workspace_id in (
            select workspace_id from workspace_users where user_id = auth.uid()
        )
    );

-- Ensure VISITOR list type exists
do $$ begin
    if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace where t.typname = 'list_type') then
        raise exception 'list_type enum not found';
    end if;
    begin
        alter type "public"."list_type" add value if not exists 'VISITOR';
    exception when duplicate_object then null; end;
end $$;

-- Visitor contacts table: per workspace/pixel list capture
create table "public"."visitor_contacts" (
    "id" uuid not null default gen_random_uuid(),
    "workspace_id" uuid not null references workspaces(id) on delete cascade,
    "tracking_pixel_id" uuid not null references tracking_pixels(id) on delete cascade,
    "visitor_list_id" uuid not null references lists(id) on delete cascade,
    "email" text not null,
    "first_name" text,
    "last_name" text,
    "full_name" text,
    "linkedin_url" text,
    "created_at" timestamp with time zone not null default now(),
    primary key (id),
    unique (workspace_id, visitor_list_id, email)
);

alter table "public"."visitor_contacts" enable row level security;

create index idx_visitor_contacts_workspace on public.visitor_contacts(workspace_id);
create index idx_visitor_contacts_pixel on public.visitor_contacts(tracking_pixel_id);
create index idx_visitor_contacts_list on public.visitor_contacts(visitor_list_id);

create policy "Users can manage visitor_contacts in their workspace" on visitor_contacts
    for all using (
        workspace_id in (
            select workspace_id from workspace_users where user_id = auth.uid()
        )
    ) with check (
        workspace_id in (
            select workspace_id from workspace_users where user_id = auth.uid()
        )
    );


