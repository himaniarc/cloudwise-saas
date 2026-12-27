import { useMemo, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  BookOpen,
  Calculator,
  ChevronRight,
  Cloud,
  Columns2,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  Menu,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useCloudWise } from "../../context/CloudWiseContext";

const NAV_GROUPS = [
  {
    title: "Workspace",
    items: [
      { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
      { to: "/advisor", label: "Service Advisor", icon: Cloud },
      { to: "/cost-calculator", label: "Cost Calculator", icon: Calculator },
      { to: "/simulator", label: "Auto-scaling Simulator", icon: Activity },
    ],
  },
  {
    title: "Scenarios",
    items: [
      { to: "/scenarios", label: "Saved Scenarios", icon: FolderKanban },
      { to: "/compare", label: "Compare Scenarios", icon: Columns2 },
    ],
  },
  {
    title: "Transparency",
    items: [{ to: "/how-we-decide", label: "How We Decide", icon: BookOpen }],
  },
];

const ROUTE_TITLES = {
  "/": "Overview",
  "/advisor": "Service Advisor",
  "/cost-calculator": "Cost Calculator",
  "/simulator": "Auto-scaling Simulator",
  "/scenarios": "Saved Scenarios",
  "/compare": "Compare Scenarios",
  "/how-we-decide": "How We Decide",
};

export default function AppShell({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const { health, config } = useCloudWise();
  const location = useLocation();
  const navigate = useNavigate();

  const currentPageTitle = useMemo(() => {
    if (location.pathname.startsWith("/scenario/")) {
      return "Scenario Snapshot";
    }
    return ROUTE_TITLES[location.pathname] || "Overview";
  }, [location.pathname]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const pageMatches = NAV_GROUPS.flatMap((g) => g.items)
      .filter((item) => item.label.toLowerCase().includes(q))
      .map((item) => ({
        id: `page-${item.to}`,
        title: item.label,
        subtitle: "Page",
        to: item.to,
      }));

    const ruleMatches = (config?.decisionRules || [])
      .filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q) ||
          r.outcome.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((r) => ({
        id: `rule-${r.id}`,
        title: `${r.id}: ${r.title}`,
        subtitle: `Rule → ${r.outcome}`,
        to: "/how-we-decide",
      }));

    return [...pageMatches, ...ruleMatches].slice(0, 6);
  }, [searchQuery, config]);

  const renderSidebarContent = () => (
    <>
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200/80 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm">
          <Cloud className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-sm font-semibold leading-tight text-slate-900">
            CloudWise
            <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#2563EB]">
              v1
            </span>
          </div>
          <div className="text-[11px] text-slate-500">ABES Cloud Advisor</div>
        </div>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {group.title}
            </div>
            <nav className="flex flex-col gap-1">
              {group.items.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150 ${
                      isActive
                        ? "bg-blue-50 text-[#2563EB]"
                        : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-4 w-4 shrink-0 transition-colors ${
                          isActive
                            ? "text-[#2563EB]"
                            : "text-slate-400 group-hover:text-slate-600"
                        }`}
                      />
                      <span className="truncate">{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
        ))}
      </div>

      <div className="space-y-3 border-t border-slate-200/80 p-4">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">System Status</span>
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                health?.status === "ok" ? "text-emerald-700" : "text-amber-700"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  health?.status === "ok"
                    ? "bg-emerald-500"
                    : "animate-pulse bg-amber-500"
                }`}
              />
              {health?.status === "ok" ? "Online" : "Checking"}
            </span>
          </div>
          <div className="mt-2 space-y-1 text-[11px] text-slate-500">
            <div className="flex justify-between">
              <span>Database</span>
              <span className="font-medium text-slate-700">
                {health?.database === "connected"
                  ? "Connected"
                  : health?.database === "not_configured"
                  ? "URL needed"
                  : health?.database || "Unknown"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Problem</span>
              <span className="font-medium text-slate-700">
                #{health?.problem || 2} (CloudWise)
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-1">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-[#2563EB]">
            PK
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-slate-800">
              Pushpendra Verma
            </div>
            <div className="truncate font-mono text-[10px] text-slate-500">
              {health?.roll_no || "2500320100881"}
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white lg:flex">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 flex w-64 flex-col border-r border-slate-200 bg-white shadow-xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Navigation */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav
              aria-label="Breadcrumb"
              className="hidden items-center gap-1.5 text-xs sm:flex"
            >
              <Link
                to="/"
                className="font-medium text-slate-500 transition-colors hover:text-slate-800"
              >
                CloudWise
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-semibold text-slate-900">
                {currentPageTitle}
              </span>
            </nav>
            <span className="text-sm font-semibold text-slate-900 sm:hidden">
              {currentPageTitle}
            </span>
          </div>

          {/* Global Search & Quick Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                placeholder="Search pages or decision rules..."
                className="w-64 rounded-lg border border-slate-200 bg-slate-50/80 py-1.5 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 transition-all focus:w-72 focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              />
              {searchFocused && searchResults.length > 0 && (
                <div className="absolute right-0 mt-1.5 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                  {searchResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onMouseDown={() => {
                        navigate(item.to);
                        setSearchQuery("");
                      }}
                      className="flex w-full items-center justify-between px-3.5 py-2 text-left text-xs transition-colors hover:bg-blue-50/60"
                    >
                      <span className="font-medium text-slate-800">
                        {item.title}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {item.subtitle}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/how-we-decide"
              title="Decision Rules & Rate Card"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800"
            >
              <HelpCircle className="h-4 w-4" />
            </Link>

            <Link
              to="/advisor"
              className="hidden items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-[#2563EB] transition-colors hover:bg-blue-100 sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Advisor
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
