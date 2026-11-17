import { UserCircle } from "lucide-react";

type Props = {
  workspaceOwnerName?: string;
  activeUsers: number;
};

const WorkspaceMembersCont = ({ workspaceOwnerName, activeUsers }: Props) => {
  return (
    <div className="relative isolate max-w-full overflow-hidden rounded-2xl border border-white/5 bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-5 shadow-[0_15px_35px_rgba(0,0,0,0.9)] transition-all duration-300 ease-in-out">
      <h3 className="mb-2 text-sm font-medium text-zinc-300">Members</h3>
      <div className="flex items-center">
        <p className="text-xl font-bold text-white">{activeUsers}</p>
        <p className="ml-2 text-xs text-zinc-400">Active Members</p>
      </div>
      <div className="mt-3 border-t border-zinc-800/50 pt-3">
        <div className="flex items-center text-zinc-400">
          <UserCircle className="mr-1 h-3 w-3" />
          <span className="text-xs">Created by {workspaceOwnerName}</span>
        </div>
      </div>
    </div>
  );
};

export default WorkspaceMembersCont;
