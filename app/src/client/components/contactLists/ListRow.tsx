import { ListRow as ListRowSchema } from "@reachpilot-ai/db";
import { EnvelopeIcon } from "@heroicons/react/24/solid";
import { useParams, useRouter } from "next/navigation";
import React from "react";

interface Props {
  list: ListRowSchema;
}

export default function ListRow({ list }: Props) {
  const router = useRouter();
  const params = useParams();
  const id = (params?.id as string) ?? "";

  return (
    <li
      key={list.id}
      onClick={() =>
        router.push(`/lists/${list.id}?type=${list.type}&name=${list.name}`)
      }
      className={`mt-2 flex cursor-pointer list-none justify-start gap-4 rounded-lg py-3 pl-4 text-sm hover:bg-[#0f1b2d] hover:font-semibold hover:text-gray-200 ${id === list.id ? "bg-[#0f1b2d] font-semibold text-gray-200" : ""}`}>
      {list.type === "DOMAIN" ? (
        "@"
      ) : (
        <EnvelopeIcon width={16} className="text-gray-500" />
      )}{" "}
      {list.name}
    </li>
  );
}
