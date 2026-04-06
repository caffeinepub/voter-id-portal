import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Search, Shield, UserPlus } from "lucide-react";

const tabs = [
  { to: "/", label: "Home", icon: Home, ocid: "bottomnav.home.link" },
  {
    to: "/",
    label: "Search",
    icon: Search,
    ocid: "bottomnav.search.link",
    scrollToSearch: true,
  },
  {
    to: "/register",
    label: "Register",
    icon: UserPlus,
    ocid: "bottomnav.register.link",
  },
  { to: "/admin", label: "Admin", icon: Shield, ocid: "bottomnav.admin.link" },
] as const;

export default function BottomNav() {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const handleTabClick = (tab: (typeof tabs)[number]) => {
    if ("scrollToSearch" in tab && tab.scrollToSearch) {
      const el = document.getElementById("voter-lookup-section");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Main navigation"
    >
      <div className="flex items-stretch h-16">
        {tabs.map((tab) => {
          const isActive =
            tab.to === "/"
              ? currentPath === "/"
              : currentPath.startsWith(tab.to);
          const Icon = tab.icon;

          return (
            <Link
              key={tab.label}
              to={tab.to}
              onClick={() => handleTabClick(tab)}
              className="flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors relative"
              style={{
                color: isActive ? "#138808" : "#9CA3AF",
              }}
              data-ocid={tab.ocid}
              aria-current={isActive ? "page" : undefined}
            >
              {isActive && (
                <span
                  className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-10 rounded-b-full"
                  style={{ backgroundColor: "#138808" }}
                />
              )}
              <Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 1.75} />
              <span
                className="text-xs leading-none"
                style={{ fontWeight: isActive ? 600 : 400 }}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
