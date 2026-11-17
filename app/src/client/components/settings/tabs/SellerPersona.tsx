import React from "react";
import { useQuery } from "@tanstack/react-query";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { useUser } from "@/client/hooks/useUser";
import { SellerPersonaCard } from "../../common/campaign/SellerPersonaCard";
import { Spinner } from "../../ui/spinner";
import { Alert, AlertDescription } from "../../ui/alert";
import { AlertCircle } from "lucide-react";

const placeholderPersona = {
  id: "placeholder-id",
  workspace_id: "placeholder-workspace-id",
  company_name: "Your Company Name",
  company_url: "https://yourcompanyurl.com",
  created_at: new Date().toISOString(),
  email_psychology: null,
  goals: [],
  linkedin_url: null,
  name: "Your Name",
  owner_email: null,
  photo_url: null,
  responsibilities: [],
  signature_html: "",
  signature_text: "",
  title: "CEO",
  updated_at: new Date().toISOString(),
  meeting_url: null,
  company_phone_number: null,
  tone: "",
  product_description: "",
  mailboxes: [],
  linkedin_accounts: [],
};

export default function SellerPersona() {
  const { data: sellerPersonas, isLoading } = useQuery(sellerPersonaApi.all);

  const user = useUser();

  if (isLoading) {
    return (
      <div className="mt-20 flex h-full w-full justify-center">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  const validPersonas =
    sellerPersonas?.filter(
      (p) => p.mailboxes.length > 0 || (p.linkedin_accounts || [])?.length > 0,
    ) || [];

  const noValidPersonas = validPersonas.length === 0;

  return (
    <div className="w-full">
      {noValidPersonas && sellerPersonas && sellerPersonas.length > 0 && (
        <Alert variant="warning" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            None of your personas have mailboxes or LinkedIn associated with
            them. Add mailboxes or Linkedins to use them in campaigns.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-8 py-10 md:grid-cols-2 lg:grid-cols-3">
        {sellerPersonas?.map((persona, index) => (
          <SellerPersonaCard
            key={persona.id}
            sellerPersona={persona}
            name="sellerPersonas"
            index={index}
            isView={!user.canEdit}
            isCampaignMode={false}
          />
        ))}

        <SellerPersonaCard
          sellerPersona={placeholderPersona}
          name="sellerPersonas"
          index={0}
          isAddPersona
          isView={!user.canEdit}
          isCampaignMode={false}
        />
      </div>
      <div className="card-gradient mb-12 mt-6 p-6">
        <div className="mb-4 flex items-start">
          <AlertCircle className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-amber-500" />
          <div>
            <h3 className="text-base font-medium">
              Why create sender personas?
            </h3>
            <p className="mt-1 text-sm text-zinc-400">
              Sender personas help personalize your email campaigns by allowing
              you to test different sender identities. Create multiple personas
              to represent different roles in your organization, then A/B test
              which personas resonate best with your target audience.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
