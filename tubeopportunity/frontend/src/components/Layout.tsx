import { NavLink } from "react-router-dom";
import { Compass, History, Radar, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Compass, end: true },
  { to: "/analyze", label: "Analyze", icon: Radar, end: false },
  { to: "/recent", label: "Recent Analyses", icon: History, end: false },
];

function NavContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-accent/15 text-white"
                : "text-white/60 hover:bg-white/5 hover:text-white"
            }`
          }
        >
          <Icon size={18} strokeWidth={2} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#FBFAF7] md:flex">
      {/* Desktop dark sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:shrink-0 bg-ink text-white px-5 py-6">
        <div className="flex items-center gap-2 px-1 pb-8">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-accent">
            <Radar size={18} strokeWidth={2.5} className="text-white" />
          </div>
          <span className="font-display text-lg font-semibold tracking-tight">
            TubeOpportunity
          </span>
        </div>
        <NavContent />
        <div className="mt-auto pt-8 text-xs leading-relaxed text-white/35">
          Insights are built from public YouTube data only. No private analytics are used.
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="flex items-center justify-between bg-ink px-4 py-3 text-white md:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent">
            <Radar size={16} strokeWidth={2.5} className="text-white" />
          </div>
          <span className="font-display text-base font-semibold tracking-tight">
            TubeOpportunity
          </span>
        </div>
        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-md p-1.5 text-white/80 hover:bg-white/10"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {mobileOpen && (
        <div className="bg-ink px-4 pb-4 md:hidden">
          <NavContent onNavigate={() => setMobileOpen(false)} />
        </div>
      )}

      <main className="flex-1 min-w-0">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 md:px-8 md:py-10">{children}</div>
      </main>
    </div>
  );
}
