"use client";

import { createSupabaseClient } from "@/client/services/supabase";
import Cookies from "js-cookie";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/client/components/ui/popover";
import { Avatar, AvatarFallback } from "@/client/components/ui/avatar";
import { Button } from "@/client/components/ui/button";
import { useUser } from "@/client/hooks/useUser";

const ButtonAccount = () => {
  const supabase = createSupabaseClient();
  const user = useUser();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    Cookies.remove("linkedinToken");
    window.location.href = "https://reachpilot.ai";
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <div className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-[#b4b4bee6] hover:bg-[#23232880] hover:text-[#dcdce6f2]">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-[#27272a] font-bold text-white">
              {user.user?.email?.slice(0, 1).toUpperCase() || "A"}
            </AvatarFallback>
          </Avatar>
          <p>Logout</p>
        </div>
      </PopoverTrigger>
      <PopoverContent className="z-[99] max-w-[200px] border-[#ffffff14] bg-[#121418] p-2">
        <Button
          onClick={handleSignOut}
          variant="ghost"
          className="!h-auto w-full !border-0 px-3 py-2.5 !text-sm !leading-normal !text-red-500 hover:!bg-[#23232880] focus-visible:!shadow-none">
          Logout
        </Button>
      </PopoverContent>
    </Popover>
  );
};

export default ButtonAccount;
