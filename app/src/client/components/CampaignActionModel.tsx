import { Button, type ButtonProps } from "./ui/button";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import Loader from "./Loader";

interface ActionModalProps {
  isOpen?: boolean;
  isOnOpenChange?: (isOpen: boolean) => void;
  title?: string;
  description?: string;
  titleDescription?: string;
  icon?: React.ReactNode[];
  btnText?: string;
  onClick?: () => void;
  handleSubmit?: () => void;
  handleClose?: () => void;
  variant?: ButtonProps["variant"];
  btnClassName?: string;
  isLoading?: boolean;
}

const CampaignActionModel = ({
  isOpen,
  // isOnOpenChange,
  title,
  description,
  titleDescription,
  icon,
  btnText,
  handleSubmit,
  handleClose,
  variant = "outline",
  btnClassName,
  isLoading,
}: ActionModalProps) => {
  // Removed MutationObserver - let Radix UI handle body styles automatically

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          handleClose?.();
        }
        // Let Radix UI handle body styles automatically - no manual manipulation needed
      }}>
      <DialogContent className="bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            {icon}
            <DialogTitle className="text-white">{title}</DialogTitle>
          </div>
          <DialogDescription>{titleDescription}</DialogDescription>
        </DialogHeader>
        <div className="text-muted-foreground text-sm">{description}</div>

        <DialogFooter className="gap-3">
          <Button
            variant="outline"
            onClick={handleClose}
            className="bg-black"
            tabIndex={0}>
            Cancel
          </Button>
          <Button
            variant={variant}
            onClick={handleSubmit}
            disabled={isLoading}
            tabIndex={0}
            className={btnClassName}>
            {isLoading ? <Loader position="relative" color="black" /> : btnText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CampaignActionModel;
