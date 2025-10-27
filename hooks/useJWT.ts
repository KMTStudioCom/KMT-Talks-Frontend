"use client";
import { useState, useEffect } from "react";
interface JWTData {
  uid: string;
  email: string;
  exp: number;
  avatar_uri: string;
  full_name: string;
  global_roles: string[];
}
export default function useJWT() {
  const [jwt] = useState<string | null>(
    typeof window !== "undefined"
      ? document?.cookie
          .split(";")
          .find((c) => c.trim().startsWith("access_token="))
          ?.split("=")[1] || null
      : null,
  );
  const [jwtData, setJWTData] = useState<JWTData | null>(null);
  useEffect(() => {
    if (jwt) {
      const payload = jwt.split(".")[1];
      const decoded = JSON.parse(
        new TextDecoder().decode(
          Uint8Array.from(atob(payload), (c) => c.charCodeAt(0)),
        ),
      ) as JWTData;
      // set avatarURL
      setJWTData(decoded);
    }
  }, [jwt]);
  return { jwt, jwtData };
}
