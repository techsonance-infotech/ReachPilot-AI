"use client";

import { ContactsUploadModal } from "@/client/components/lists/import/ContactsUploadModal";
import { DomainUploadModal } from "@/client/components/lists/import/DomainUploadModal";
import { Button, ButtonProps } from "@/client/components/ui/button";
import { useState } from "react";

interface UploadCSVButtonProps extends ButtonProps {
  csvType?: "domain" | "contact" | "linkedIn";
  onListCreation: (listId: string) => void | Promise<void>;
}

export const UploadCSVButton = ({
  csvType = "domain",
  onListCreation,
  ...props
}: UploadCSVButtonProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <Button type="button" onClick={() => setIsModalOpen(true)} {...props} />

      {isModalOpen && csvType === "domain" && (
        <DomainUploadModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onDomainListCreated={onListCreation}
        />
      )}

      {isModalOpen && csvType === "contact" && (
        <ContactsUploadModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onListCreated={onListCreation}
        />
      )}
      {isModalOpen && csvType === "linkedIn" && (
        <ContactsUploadModal
          type={csvType}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onListCreated={onListCreation}
        />
      )}
    </>
  );
};
