import { companyDetailApi } from "@/client/api/query-keys/companyDetail";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import CompanyForm from "../../company/CompanyForm";
import { Spinner } from "../../ui/spinner";

export default function Company() {
  const { data: companyDetail, isLoading } = useQuery(companyDetailApi.single);

  return (
    <div className="mx-auto max-w-full">
      {isLoading && (
        <div className="mt-80 flex h-full w-full justify-center">
          <Spinner height={20} width={20} />
        </div>
      )}
      {!isLoading && <CompanyForm companyDetail={companyDetail} />}
    </div>
  );
}
