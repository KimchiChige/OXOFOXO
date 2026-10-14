"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/useAuth";
import AdminPanel from "@/components/admin/AdminPanel";

export default function AdminPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace("/admin/login");
  }, [loading, user, router]);

  if (loading || !user) {
    return <p className="p-8 text-center text-espresso/70">Загрузка…</p>;
  }

  return <AdminPanel email={user.email ?? ""} />;
}