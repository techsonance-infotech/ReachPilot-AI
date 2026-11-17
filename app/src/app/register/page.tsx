import { Suspense } from "react";
import { Registration } from "@/client/components/login/Registration";

export default function RegistrationPage() {
  return (
    <Suspense>
      <Registration />
    </Suspense>
  );
}
