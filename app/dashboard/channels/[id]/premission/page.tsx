"use client";
import {
  useGroupInfo,
  useGroupMembers,
  useRoles,
  useGrantRole,
  useRevokeRole,
  type GroupMember,
} from "@/hooks/useAPI";
import { toast } from "sonner";
import { motion } from "motion/react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Error from "@/components/Error";
import Loader from "@/components/Loader";
import { useState, use, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserPlus, X, ArrowLeft } from "lucide-react";
import Link from "next/link";
import UserPicker from "@/components/UserPicker";

export default function Page(props: {
  params: Promise<{
    id: string;
  }>;
}) {
  const params = use(props.params);
  const { id } = params;
  const { isPending, error, data } = useGroupInfo(id);

  const { data: roles } = useRoles();
  const {
    data: members,
    refetch: refetchMembers,

    isPending: membersPending,
  } = useGroupMembers(Number(id));
  const grantRoleMutation = useGrantRole();
  const revokeRoleMutation = useRevokeRole();
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [revokeUser, setRevokeUser] = useState<{
    uid: string;
    role: string | number;
  } | null>(null);

  const hasExistingRole = (uid: string, roleName: string): boolean => {
    const member = members?.data?.find((m: GroupMember) => m.uid === uid);
    return !!member?.roles?.some((r) => r.name === roleName);
  };

  async function handleGrantRole() {
    if (!selectedUser || !selectedRole) return;
    if (hasExistingRole(selectedUser, selectedRole)) {
      toast.error("使用者已經擁有此權限");
      return;
    }
    setDialogOpen(false);
    const toastId = toast.loading("正在新增權限⋯⋯", {
      duration: Infinity,
    });
    try {
      const result = await grantRoleMutation.mutateAsync({
        target_uid: selectedUser,
        target_group_id: Number(id),
        role_payload: selectedRole,
      });
      console.log(result);
      await refetchMembers();
      toast.success("權限已新增！");
    } catch (e) {
      toast.error("新增權限失敗");
    } finally {
      toast.dismiss(toastId);
    }
    setSelectedUser("");
    setSelectedRole("");
  }

  async function handleRevokeRole(uid: string, role: number | string) {
    setRevokeUser({ uid, role });
    setRevokeDialogOpen(true);
  }

  async function confirmRevokeRole() {
    if (!revokeUser) return;

    setRevokeDialogOpen(false);
    const toastId = toast.loading("正在移除權限⋯⋯", {
      duration: Infinity,
    });
    try {
      await revokeRoleMutation.mutateAsync({
        target_uid: revokeUser.uid,
        target_group_id: Number(id),
        role_payload: revokeUser.role,
      });
      await refetchMembers();
      toast.dismiss(toastId);
      toast.success("權限已移除！");
    } catch (e) {
      toast.dismiss(toastId);
      toast.error("移除權限失敗");
    }
    setRevokeUser(null);
  }

  return (
    <div className="container max-w-4xl py-6">
      <Button asChild size="sm" variant="outline">
        <Link href={`/dashboard/channels/${id}/`}>
          <ArrowLeft size={20} className="mr-2" />
          返回
        </Link>
      </Button>
      {isPending || (membersPending && <Loader />)}
      {error && <Error />}
      {!isPending && !membersPending && data && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mx-auto mt-2"
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>{data.name}</CardTitle>
                <CardDescription>管理群組成員與權限</CardDescription>
              </div>
              <Button
                onClick={() => {
                  setDialogOpen(true);
                  setSelectedRole("");
                  setSelectedUser("");
                }}
              >
                <UserPlus className="mr-2 h-4 w-4" />
                新增成員
              </Button>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>新增成員</DialogTitle>
                    <DialogDescription>
                      輸入使用者 ID 並選擇要賦予的角色。
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="uid">使用者</Label>
                      <UserPicker
                        value={selectedUser}
                        onChange={setSelectedUser}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="role">角色</Label>
                      <Select
                        onValueChange={(val) => setSelectedRole(val)}
                        value={selectedRole}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="選擇角色" />
                        </SelectTrigger>
                        <SelectContent>
                          {roles?.data?.map((r: any) => (
                            <SelectItem key={r.role_id} value={r.name}>
                              {r.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <div>
                      {selectedUser &&
                        selectedRole &&
                        hasExistingRole(selectedUser, String(selectedRole)) && (
                          <p className="text-destructive mt-2 text-sm">
                            使用者已擁有此權限
                          </p>
                        )}
                    </div>
                    <Button
                      onClick={() => {
                        handleGrantRole();
                      }}
                      disabled={
                        !selectedUser ||
                        !selectedRole ||
                        hasExistingRole(selectedUser, String(selectedRole))
                      }
                    >
                      新增
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {!!members && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-60">成員</TableHead>
                      <TableHead>權限</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {members.data?.map((member: GroupMember) => (
                      <TableRow key={member.uid}>
                        <TableCell className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={member.avatar_uri} />
                            <AvatarFallback>
                              {member.name.slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{member.name}</div>
                            <div className="text-muted-foreground text-sm">
                              {member.email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-2">
                            {member.roles?.map((r) => (
                              <Badge
                                key={r.id}
                                variant="secondary"
                                className="flex items-center gap-2"
                              >
                                {r.name}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="hover:text-destructive h-4 w-4 p-0"
                                  onClick={() =>
                                    handleRevokeRole(member.uid, r.name)
                                  }
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
          <Dialog open={revokeDialogOpen} onOpenChange={setRevokeDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>確認移除權限</DialogTitle>
                <DialogDescription>
                  {members?.data?.find(
                    (m: GroupMember) => m.uid === revokeUser?.uid,
                  )?.name && (
                    <>
                      確定要移除「
                      <span className="font-semibold">
                        {
                          members?.data?.find(
                            (m: GroupMember) => m.uid === revokeUser?.uid,
                          )?.name
                        }
                      </span>
                      」的{" "}
                      <span className="font-semibold">{revokeUser?.role}</span>{" "}
                      權限嗎？
                    </>
                  )}
                </DialogDescription>
              </DialogHeader>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setRevokeDialogOpen(false)}
                >
                  取消
                </Button>
                <Button variant="destructive" onClick={confirmRevokeRole}>
                  確認移除
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </motion.div>
      )}
    </div>
  );
}
