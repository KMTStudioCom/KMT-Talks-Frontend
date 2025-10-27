"use client";
import { useEffect } from "react";
import useJWT from "@/hooks/useJWT";
import { useLogout } from "@/hooks/useAPI";
import Loader from "@/components/Loader";

export default function Page() {
  const { jwt } = useJWT();
  const logout = useLogout();
  useEffect(() => {
    if (jwt && typeof window !== "undefined") {
      logoutAction();
    } else {
      if (typeof window !== "undefined") {
        location.href = "https://kmt.studio/auth/logout";
      }
    }
  }, [jwt]);
  async function logoutAction() {
    await logout.mutateAsync();
    // refresh page
    window.location.reload();
  }
  return <Loader />;
}
