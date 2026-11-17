alter table "public"."campaigns" drop column "competitor_takedown";

alter table "public"."campaigns" drop column "concrete_example";

alter table "public"."campaigns" add column "temp_offer" jsonb[];

update "public"."campaigns"
set "temp_offer" = array[
  jsonb_build_object('details', offer, 'cta_text', cta_text, 'cta_url', cta_url, 'benefits', benefits, 'social_proof', social_proof, 'embed_image_url', embed_image_url, 'attach_file_url', attach_file_url),
  jsonb_build_object('details', offer, 'cta_text', cta_text, 'cta_url', cta_url, 'benefits', benefits, 'social_proof', social_proof, 'embed_image_url', embed_image_url, 'attach_file_url', attach_file_url),
  jsonb_build_object('details', offer, 'cta_text', cta_text, 'cta_url', cta_url, 'benefits', benefits, 'social_proof', social_proof, 'embed_image_url', embed_image_url, 'attach_file_url', attach_file_url),
  jsonb_build_object('details', offer, 'cta_text', cta_text, 'cta_url', cta_url, 'benefits', benefits, 'social_proof', social_proof, 'embed_image_url', embed_image_url, 'attach_file_url', attach_file_url)
];

alter table "public"."campaigns" alter column "temp_offer" set not null;

alter table "public"."campaigns" drop column "offer";
alter table "public"."campaigns" drop column "cta_text";
alter table "public"."campaigns" drop column "cta_url";
alter table "public"."campaigns" drop column "benefits";
alter table "public"."campaigns" drop column "social_proof";
alter table "public"."campaigns" drop column "embed_image_url";
alter table "public"."campaigns" drop column "attach_file_url";
alter table "public"."campaigns" drop column "embed_send_stage";
alter table "public"."campaigns" drop column "attach_send_stage";

alter table "public"."campaigns" rename column "temp_offer" to "offer";

alter table "public"."campaigns" alter column "metadata" type jsonb using metadata::jsonb;

update "public"."campaigns"
set "metadata" = jsonb_set(
  coalesce(metadata, '{}'::jsonb),
  '{wizard}',
  jsonb_build_object(
    'currentStep', 1,
    'steps', jsonb_build_object(
      'emails', jsonb_build_object(
        'status', 'Success',
        'emailSequences', coalesce(metadata->'emailSequences', '[]'::jsonb),
        'emailsOutdated', coalesce(metadata->'emailsOutdated', 'false'::jsonb)
      )
    )
  )
);

update "public"."campaigns"
set "metadata" = metadata - 'emailSequences' - 'emailsOutdated';
