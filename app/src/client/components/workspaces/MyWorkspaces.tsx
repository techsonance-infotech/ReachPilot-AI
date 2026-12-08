import { useChangeCurrentWorkspace } from "@/client/api/mutations/workspace";
import { workspaceApi } from "@/client/api/query-keys/workspace";
import { formatDate } from "@/common/utils/dayjs";
import { handleWorkspaceChanged } from "@/common/utils/localstorage";
import { WorkspaceWithRole } from "@reachpilot-ai/db";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Building, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import Loader from "../Loader";

type Props = {
  currentWorkspaceId?: string;
};

const tableHeaders = [
  { name: "Workspace", align: "text-left" },
  { name: "Role", align: "text-left" },
  { name: "Members", align: "text-left" },
  { name: "Created", align: "text-left" },
  { name: "Actions", align: "text-right" },
];

const MyWorkspaces = ({ currentWorkspaceId }: Props) => {
  const router = useRouter();

  const { data: workspaces } = useQuery(workspaceApi.myWorkspaces);

  const { encodedKey, encodedYesValue } = handleWorkspaceChanged();

  const {
    mutateAsync: changeCurrentWorkspace,
    isPending: isChangingCurrentWorkspace,
  } = useChangeCurrentWorkspace();

  const onSelectWorkspace = async (workspace: WorkspaceWithRole) => {
    await changeCurrentWorkspace(workspace.id);
    if (encodedKey) {
      window.localStorage.setItem(encodedKey, encodedYesValue);
    }
    router.push("/dashboard");
  };

  return (
    <div className="relative isolate mb-6 overflow-hidden rounded-2xl border border-white/5 bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-5 shadow-[0_15px_35px_rgba(0,0,0,0.9)]">
      <h3 className="mb-3 text-base font-medium text-white">My Workspaces</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-zinc-800">
          <thead className="bg-gradient-to-b from-zinc-900/80 to-zinc-950/90">
            <tr>
              {tableHeaders.map((header) => (
                <th
                  key={header.name}
                  scope="col"
                  className={`px-6 py-3 ${header.align} text-xs font-medium uppercase tracking-wider text-zinc-400`}>
                  {header.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800 bg-zinc-900/20">
            {workspaces && workspaces.length ? (
              <>
                {workspaces.map((workspace) => (
                  <tr
                    key={workspace.id}
                    className={
                      workspace.id === currentWorkspaceId
                        ? "bg-[#0062391a] hover:bg-[#0062391a]"
                        : "bg-transparent transition-colors duration-150 hover:bg-zinc-900/50"
                    }>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-[#00623980] bg-zinc-900">
                          <Building className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-white">
                            {workspace.name}
                          </div>
                          <div className="mt-0.5 text-xs text-zinc-500">
                            ID: {workspace.id.substring(0, 8)}...
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className="text-[16px] text-white">
                        {workspace?.role}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center">
                        <Users className="mr-2 h-4 w-4 text-zinc-500" />
                        <span className="text-zinc-300">
                          {workspace.member_count}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-zinc-400">
                      {formatDate(workspace.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                      {workspace.id === currentWorkspaceId ? (
                        <span className="inline-flex items-center rounded-full bg-[#0062391a] px-3 py-0.5 text-[12px] leading-[16px] text-[#2563eb]">
                          {isChangingCurrentWorkspace ? (
                            <Loader position="relative" size={20} />
                          ) : (
                            "Current"
                          )}
                        </span>
                      ) : (
                        <div className="flex items-center justify-end">
                          <button
                            className="inline-flex items-center text-[14px] text-[#60a5fa] transition-colors duration-150 hover:text-blue-600"
                            disabled={isChangingCurrentWorkspace}
                            onClick={() => onSelectWorkspace(workspace)}>
                            <span className="mr-1">Switch</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MyWorkspaces;
