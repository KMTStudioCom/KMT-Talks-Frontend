import useJWT from "@/hooks/useJWT";
export default function UserName() {
  const { jwtData } = useJWT();
  return <span>{jwtData?.full_name || "尚未登入"}</span>;
}
