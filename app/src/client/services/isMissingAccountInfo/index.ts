import { SellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";
import { CompanyDetailRow, MailboxRow } from "@reachpilot-ai/db";

export const isMissingAccountInfo = (
    companyDetail: CompanyDetailRow | undefined,
    sellerPersonas: SellerPersonaRowWithMailboxes[] | undefined,
    mailboxes?: MailboxRow[] | undefined,
) => {
    const isMissingAccountInfo = () => {
        if (!mailboxes) {
            return (
                !companyDetail || !sellerPersonas || sellerPersonas.length === 0
            );
        }
        return (
            !companyDetail ||
            !sellerPersonas ||
            sellerPersonas.length === 0 ||
            !mailboxes ||
            mailboxes.length === 0 ||
            sellerPersonas.every(
                (sellerPersona) => sellerPersona.mailboxes.length === 0,
            )
        );
    };

    return isMissingAccountInfo();
};
