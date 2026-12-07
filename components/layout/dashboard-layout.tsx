"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getRole, isAuthenticated } from "@/lib/auth";
import { Sidebar } from "./sidebar";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [role, setRole] = useState<string | null>(null);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }
    setRole(getRole());
    setAuthorized(true);
  }, [router]);

  if (!authorized) {
    return <p className="admin-session-state" role="status">Vérification de la session…</p>;
  }

  const teamRestricted = pathname.replace(/\/$/, "") === "/dashboard/administrateurs" && role !== "super_admin";

  return (
    <div className="admin-shell">
      <a className="admin-skip" href="#contenu-admin">Aller au contenu</a>
      <Sidebar />
      <main className="admin-main" id="contenu-admin" tabIndex={-1}>
        <div className="admin-content">
          {teamRestricted ? (
            <section className="admin-denied">
              <h1>Accès réservé</h1>
              <p>Cette page est accessible aux super-administrateurs.</p>
              <Link href="/dashboard" className="admin-action">Retour au tableau de bord</Link>
            </section>
          ) : children}
        </div>
      </main>
    </div>
  );
}
