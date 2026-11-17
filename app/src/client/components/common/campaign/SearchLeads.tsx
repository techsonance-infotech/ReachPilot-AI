import { campaignApi } from "@/client/api/query-keys/campaign";
import { useQuery } from "@tanstack/react-query";
import { Spinner } from "../../ui/spinner";

type Props = {
  campaignId: string;
  generateFitScoreOnMount: boolean;
};

const SearchLeads = ({
  campaignId,
  //generateFitScoreOnMount
}: Props) => {
  const { data: campaign, isLoading: isCampaignLoading } = useQuery({
    ...campaignApi.single(campaignId!),
    enabled: !!campaignId,
  });

  return (
    <>
      {isCampaignLoading ? (
        <div className="m-auto flex h-screen justify-center">
          <Spinner size="xl" className="self-center" />
        </div>
      ) : campaign ? (
        //  <LeadBrowserModal
        //    campaign={campaign}
        //    initialValues={{
        //      companySizes: campaign.campaign_company.company_sizes ?? [],
        //      jobTitles: campaign.campaign_company.job_titles ?? [],
        //      locations: campaign.campaign_company.locations ?? [],
        //      keywords: campaign.campaign_company.keywords ?? [],
        //      industries: campaign.campaign_company.industries ?? [],
        //      includeCompanyFitPrompt:
        //        campaign.campaign_company.fit_scoring_filters?.company?.include
        //          ?.prompt ?? "",
        //      useCompanyFitInEmails:
        //        campaign.campaign_company.fit_scoring_filters?.company?.include
        //          ?.useInEmails ?? false,
        //      excludeCompanyFitPrompt:
        //        campaign.campaign_company.fit_scoring_filters?.company?.exclude
        //          ?.prompt ?? "",
        //    }}
        //    leads={campaign.campaign_company.buyer_personas ?? []}
        //    generateFitScoreOnMount={generateFitScoreOnMount}
        //  />
        <></>
      ) : (
        <div>Something went wrong, Please try again later.</div>
      )}
    </>
  );
};

export default SearchLeads;
