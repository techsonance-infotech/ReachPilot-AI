import { Button } from "../ui/button";
import { Dialog, DialogTitle, DialogHeader, DialogContent } from "../ui/dialog";
import { Text } from "../ui/text";

type Props = {
  label?: string;
  close: () => void;
};

const NoPermissionModal = ({ label, close }: Props) => {
  const onClose = (open: boolean) => {
    if (!open) {
      close();
    }
  };

  return (
    <Dialog defaultOpen onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Permission</DialogTitle>
        </DialogHeader>

        <div className="py-6">
          <Text>
            {label ?? "You don't have permission to perform this action."}
          </Text>
          <div className="mt-6 flex justify-end">
            <Button onClick={close}>Ok</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NoPermissionModal;
