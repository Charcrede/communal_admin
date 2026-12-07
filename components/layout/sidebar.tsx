"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { getAdmin, logout } from "@/lib/auth";
import { SidebarIcon } from "./sidebar-icons";
import type { Admin } from "@/lib/types";

const pages = [
  { name: "Tableau de bord", href: "/dashboard", icon: "overview" },
  { name: "Articles", href: "/dashboard/articles", icon: "articles" },
  { name: "Rubriques", href: "/dashboard/rubriques", icon: "rubrics" },
  { name: "Médias", href: "/dashboard/medias", icon: "media" },
  { name: "Accueil du site", href: "/dashboard/accueil", icon: "home" },
  { name: "Publicités", href: "/dashboard/publicites", icon: "advertising" },
  { name: "Administrateurs", href: "/dashboard/administrateurs", icon: "team", superOnly: true },
] as const;

export function Sidebar() {
  const pathname = usePathname().replace(/\/$/, "");
  const [open, setOpen] = useState(false);
  const [admin, setAdmin] = useState<Admin | null>(null);

  useEffect(() => setAdmin(getAdmin()), []);

  return (
    <aside className="admin-sidebar" onKeyDown={event => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        document.getElementById("admin-menu-button")?.focus();
      }
    }}>
      <div className="admin-sidebar-heading">
        <Link href="/dashboard" className="admin-brand" onClick={() => setOpen(false)}>
          <Image src="/logo.png" alt="" width={39} height={39} />
          <span>Communal Info<small>Espace rédaction</small></span>
        </Link>
        <button type="button" id="admin-menu-button" className="admin-menu-button"
          aria-controls="admin-navigation" aria-expanded={open}
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      <div id="admin-navigation" className="admin-navigation" data-open={open}>
        <nav aria-label="Navigation de la rédaction">
          {pages.filter(page => !("superOnly" in page) || admin?.role === "super_admin").map(({ name, href, icon }) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)}>
              <SidebarIcon name={icon} active={pathname === href} /> {name}
            </Link>
          ))}
        </nav>
        <div className="admin-account">
          <Link href="/dashboard/profile" aria-current={pathname === "/dashboard/profile" ? "page" : undefined} onClick={() => setOpen(false)}>
            <SidebarIcon name="profile" active={pathname === "/dashboard/profile"} />
            <span>{admin?.name || "Mon profil"}<small>{admin?.role === "super_admin" ? "Super-administrateur" : "Administrateur"}</small></span>
          </Link>
          <button type="button" onClick={logout}><SidebarIcon name="logout" /> Déconnexion</button>
        </div>
      </div>
    </aside>
  );
}
