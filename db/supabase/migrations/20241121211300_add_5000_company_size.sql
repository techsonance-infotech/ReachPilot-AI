ALTER TABLE public.campaign_companies
    ALTER COLUMN company_sizes TYPE TEXT[];

UPDATE public.campaign_companies
SET company_sizes = ARRAY(
    SELECT unnest(
        CASE
            WHEN '1000+' = ANY(company_sizes::TEXT[]) THEN 
                company_sizes::text[] || '{1001-5000,5000+}'::TEXT[]
            ELSE company_sizes::TEXT[]
        END
    )
    WHERE NOT ('1000+' = ANY(company_sizes))
);
UPDATE public.campaign_companies
SET company_sizes = ARRAY(
    SELECT elem
    FROM unnest(company_sizes) AS elem
    WHERE elem != '1000+'
);

CREATE TYPE public."new_company_sizes" AS ENUM (
    '1-10',
    '11-50',
    '51-100',
    '101-500',
    '501-1000',
    '1001-5000',
    '5000+'
);

ALTER TABLE public.campaign_companies
    ALTER COLUMN company_sizes TYPE new_company_sizes[]
   USING company_sizes::new_company_sizes[];

DROP TYPE public."company_sizes";

ALTER TYPE public."new_company_sizes"
    RENAME TO "company_sizes";
