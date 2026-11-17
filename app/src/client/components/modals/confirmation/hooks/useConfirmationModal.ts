import {
    ConfirmationCloseMode,
    ConfirmationModalProps,
} from "@/client/components/modals/confirmation/modals/ConfirmationModal";
import { Modals } from "@/client/components/modals/modal-renderer/ModalConfig";
import { useModal } from "@/client/components/modals/modal-renderer/useModal";
import { ReactNode } from "react";

export type UseConfirmationModalOptions<T = never> = {
    onConfirm?: (data: T) => void | Promise<void>;
    onCancel?: T extends never ? () => void : (data: T) => void;
    hideCancelButton?: boolean;
    title?: ReactNode;
    description?: ReactNode;
    cancelButtonText?: string;
    confirmButtonText?: string;
    variant?: "primary" | "danger" | "success";
    data?: T;
    confirmationCloseMode?: ConfirmationCloseMode;
};

export function useConfirmationModal<T = never>({
    onConfirm,
    onCancel,
    hideCancelButton,
    title,
    description,
    cancelButtonText,
    confirmButtonText,
    variant,
    confirmationCloseMode,
}: UseConfirmationModalOptions<T> = {}) {
    const modal = useModal<ConfirmationModalProps<T>>(Modals.ConfirmationModal);

    return {
        open: (options?: UseConfirmationModalOptions<T>) => {
            modal.open({
                onConfirm,
                onCancel,
                hideCancelButton,
                title,
                description,
                cancelButtonText,
                confirmButtonText,
                variant,
                confirmationCloseMode,
                ...options,
            });
        },
        close: modal.close,
    };
}
