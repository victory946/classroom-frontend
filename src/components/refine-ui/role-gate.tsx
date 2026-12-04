import type { ReactNode } from "react";
import { useGetIdentity } from "@refinedev/core";
import { Navigate } from "react-router";

import type { User, UserRole } from "@/types";

type RoleGateProps = {
  roles: UserRole[];
  children: ReactNode;
};

export function RoleGate({ roles, children }: RoleGateProps) {
  const { data: user, isLoading } = useGetIdentity<User>();

  if (isLoading) {
    return <p className="p-6 text-sm text-muted-foreground">Loading access...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
