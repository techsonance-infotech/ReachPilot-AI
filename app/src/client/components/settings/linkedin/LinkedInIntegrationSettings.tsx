"use client";

import LinkedInIntegration from "./LinkedInIntegration";
import LiAccountList from "./LiAccountList";
import { useUser } from "@/client/hooks/useUser";

export function LinkedInIntegrationSettings() {
  const user = useUser();

  return (
    <>
      <LinkedInIntegration />
      {user.user?.id && user?.user?.app_metadata?.current_workspace_id ? (
        <LiAccountList
          {...{
            userId: user.user?.id,
            current_workspace_id:
              user?.user?.app_metadata?.current_workspace_id,
          }}
        />
      ) : null}
    </>
  );
}
