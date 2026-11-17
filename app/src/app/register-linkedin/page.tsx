import { Suspense } from "react";
import { LinkedInRegistration } from "@/client/components/linkedInRegistration/Registration";

export default function LinkedInRegistrationPage() {
  return (
    <Suspense>
      <LinkedInRegistration />
    </Suspense>
  );
}
