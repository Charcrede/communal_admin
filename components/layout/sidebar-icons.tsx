import { LayoutDashboard, FileText, Folder, Image, Users, User, LogOut, LayoutTemplate, Megaphone } from "lucide-react";

const outlines = { overview: LayoutDashboard, articles: FileText, rubrics: Folder, media: Image, team: Users, profile: User, home: LayoutTemplate, advertising: Megaphone, logout: LogOut };

const paths = {
  overview: "M2 4a2 2 0 0 1 2-2h6v9H2V4Zm10-2h8a2 2 0 0 1 2 2v3H12V2Zm10 7v11a2 2 0 0 1-2 2h-8V9h10ZM2 13h8v9H4a2 2 0 0 1-2-2v-7Z",
  articles: "M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7 2v4h4l-4-4ZM7 12v2h9v-2H7Zm0 4v2h7v-2H7Z",
  rubrics: "M2 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v1H2V6Zm0 5h20v7a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7Z",
  media: "M4 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H4Zm3.5 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM4 17l5-4 3 2 4-5 4 6v3H4v-2Z",
  team: "M14 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 19a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v2H2v-2ZM16 3a4 4 0 0 1 0 8 6 6 0 0 0 0-8Zm2 10a6 6 0 0 1 4 6v2h-2v-2c0-2.3-.7-4.3-2-6Z",
  profile: "M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10ZM3 21a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8v1H3v-1Z",
  home: "M4 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H4Zm0 6h16V5H4v4Zm0 2v8h5v-8H4Zm7 0v8h9v-8h-9Z",
  advertising: "M19 3 8 8H3a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2l2 5h3l-2-5 11 5V3Zm2 6a3 3 0 0 1 0 6V9Z",
  logout: "M4 3h7v3H5v12h6v3H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm12 3 6 6-6 6-2-2 2.5-2.5H8v-3h8.5L14 8l2-2Z",
};

export function SidebarIcon({ name, active = false }: { name: keyof typeof paths; active?: boolean }) {
  const Outline = outlines[name];
  if (!active) return <Outline size={19} strokeWidth={1.65} aria-hidden="true" />;

  return (
    <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" fillRule="evenodd" d={paths[name]} />
    </svg>
  );
}
