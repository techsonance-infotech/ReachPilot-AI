import {
    ContactSalesModalProps,
    ContactSalesFormValues,
} from "@/client/components/modals/contact-sales/modals/ContactSalesModal";
import { Modals } from "@/client/components/modals/modal-renderer/ModalConfig";
import { useModal } from "@/client/components/modals/modal-renderer/useModal";

export type UseContactSalesModalOptions = {
    onSubmit?: (values: ContactSalesFormValues) => Promise<void>;
    onSuccess?: () => void;
};

export function useContactSalesModal({
    onSubmit,
    onSuccess,
}: UseContactSalesModalOptions = {}) {
    const modal = useModal<ContactSalesModalProps>(Modals.ContactSalesModal);

    return {
        open: () => {
            modal.open({
                onSubmit,
                onSuccess,
            });
        },
        close: modal.close,
    };
}
