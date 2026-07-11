import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";

const links = [
  { to: "/", label: "Dashboard", icon: "D" },
  { to: "/tasks", label: "Tasks", icon: "T" },
  { to: "/notes", label: "Notes", icon: "N" },
  { to: "/habits", label: "Habits", icon: "H" },
  { to: "/expenses", label: "Expenses", icon: "$" },
  { to: "/vault", label: "Vault", icon: "V" },
  { to: "/journal", label: "Journal", icon: "J" },
];

export default function Sidebar() {
  const user = useSelector((s) => s.auth.user);
  const visibleLinks =
    user?.role === "admin" ? [...links, { to: "/admin", label: "Admin", icon: "A" }] : links;

  return (
    <aside className="w-60 shrink-0 border-r border-line bg-panel/60 backdrop-blur-sm min-h-screen p-5 hidden md:flex flex-col gap-1">
      <div className="flex items-center gap-2 mb-6 px-1">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber to-teal flex items-center justify-center font-display font-bold text-bg text-sm">
          L
        </div>
        <span className="font-display font-semibold text-[15px]">LifeOS AI</span>
      </div>

      {visibleLinks.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          end={l.to === "/"}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              isActive ? "bg-panel2 text-amber" : "text-muted hover:text-white hover:bg-panel2/60"
            }`
          }
        >
          <span className="w-4 text-center font-mono text-xs">{l.icon}</span>
          {l.label}
        </NavLink>
      ))}
    </aside>
  );
}
