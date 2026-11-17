import { Modals } from "@/client/components/modals/modal-renderer/ModalConfig";
import { useModal } from "@/client/components/modals/modal-renderer/useModal";
import { JoinWorkspaceModalProps } from "@/client/components/modals/workspaces/join-workspace/JoinWorkspaceModal";

export type UseJoinWorkspaceModalOptions = JoinWorkspaceModalProps;

export function useJoinWorkspaceModal(props: UseJoinWorkspaceModalOptions) {
  const modal = useModal<JoinWorkspaceModalProps>(Modals.JoinWorkspaceModal);

  return {
    open: (options?: Omit<UseJoinWorkspaceModalOptions, "onSubmit">) => {
      modal.open({ ...options, ...props });
    },
    close: modal.close,
  };
}
