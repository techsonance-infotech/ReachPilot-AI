import { currentModal } from "./CurrentModal";
import { Modals } from "./ModalConfig";

export const useModal = <P = never>(name?: Modals) => {
    return {
        open: (props?: P) => {
            if (name === undefined || name === null) {
                return;
            }

            currentModal.set({ name, props });
        },
        close: () => {
            currentModal.set(null);
        },
    };
};
