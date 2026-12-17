
"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";

type RoleGuardProps = {
  allowedRole: "customer" | "vendor" | "runner" | "admin";
  children: ReactNode;
};

const roleRoutes: Record<string, string> = {
  customer: "/dashboard",
  vendor: "/vendor",
  runner: "/runner",
  admin: "/admin",
};

export default function RoleGuard({
  allowedRole,
  children,
}: RoleGuardProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const userRole = user?.roles?.[0]?.toLowerCase();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (userRole !== allowedRole) {
      router.replace(roleRoutes[userRole ?? ""] ?? "/");
    }
  }, [user, userRole, isLoading, allowedRole, router]);

  if (isLoading || !user || userRole !== allowedRole) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-[#52643D]">
          Checking account permissions...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
