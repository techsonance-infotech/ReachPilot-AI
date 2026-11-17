import { ReactNode } from "react";

import ContactList from "@/client/components/contactLists/ContactList";

export default async function ContactListLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div>
      <div className="flex min-h-screen">
        <ContactList />
        <div className="min-h-screen max-w-[calc(100vw-32rem)] flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}
