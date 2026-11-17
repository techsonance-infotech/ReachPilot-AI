"use client";

import SellerPersonaForm from "@/client/components/sellerPersona/SellerPersonaForm";
import { linkedAccountApi } from "@/client/api/query-keys/linkedinAccounts";
import { mailboxApi } from "@/client/api/query-keys/mailbox";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import React, { useMemo, type JSX } from "react";
import Loader from "../../Loader";

export default function EditPersona(): JSX.Element {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { data: sellerPersona, isLoading: isPersonaLoading } = useQuery({
    ...sellerPersonaApi.single(id ?? ""),
    enabled: !!id,
    staleTime: 0, // 0 minute stale time
  });

  const { data: mailboxList, isLoading: isMailboxLoading } = useQuery({
    ...mailboxApi.all,
    staleTime: 60000, // 1 minute stale time
    refetchInterval: false, // Disable automatic refetching
  });

  const { data: linkedinAccounts, isLoading: isLinkedinLoading } = useQuery({
    ...linkedAccountApi.all,
    staleTime: 60000, // 1 minute stale time
    refetchInterval: false, // Disable automatic refetching
  });

  const isLoading =
    !id || isPersonaLoading || isMailboxLoading || isLinkedinLoading;
  const normalizedLinkedinAccounts = useMemo(() => {
    return (linkedinAccounts ?? []).map((account) => ({
      ...account,
      linkedin_seller_personas: account.linkedin_seller_personas ?? [],
    }));
  }, [linkedinAccounts]);

  if (isLoading) {
    return (
      <div className="mt-80 h-full w-full justify-center">
        <Loader position="relative" size={50} />
      </div>
    );
  }

  return (
    <SellerPersonaForm
      sellerPersona={sellerPersona}
      mailboxes={mailboxList}
      linkedinAccounts={normalizedLinkedinAccounts}
    />
  );
}
