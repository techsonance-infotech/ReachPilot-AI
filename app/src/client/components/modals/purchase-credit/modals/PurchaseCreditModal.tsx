import { useModal } from "@/client/components/modals/modal-renderer/useModal";
import {
  PurchaseCreditsForm,
  PurchaseCreditsFormValues,
} from "@/client/components/forms/subscriptions/PurchaseCreditsForm";
import { SubscriptionCreditProductRow } from "@reachpilot-ai/db";
import { Text } from "@/client/components/ui/text";
import {
  Dialog,
  DialogContent,
  DialogHeader,
} from "@/client/components/ui/dialog";

export type PurchaseCreditModalProps = {
  onSubmit: (values: PurchaseCreditsFormValues) => Promise<void>;
  subscriptionCreditProducts: SubscriptionCreditProductRow[];
};

export function PurchaseCreditModal({
  onSubmit,
  subscriptionCreditProducts,
}: PurchaseCreditModalProps) {
  const { close } = useModal();

  const onClose = (open: boolean) => {
    if (!open) {
      close();
    }
  };

  return (
    <Dialog defaultOpen onOpenChange={onClose}>
      <DialogContent className="h-[90vh] max-w-5xl overflow-y-auto">
        <DialogHeader>
          <Text className="text-[24px] font-semibold text-gray-100">
            Purchase Additional Credits
          </Text>
        </DialogHeader>

        <div className="py-6">
          <PurchaseCreditsForm
            initialValues={subscriptionCreditProducts.reduce((acc, product) => {
              acc[product.internal_name] = "0";
              return acc;
            }, {} as PurchaseCreditsFormValues)}
            subscriptionCreditProducts={subscriptionCreditProducts}
            onSubmit={onSubmit}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
