import { Link, useRouterState } from "@tanstack/react-router";
import { Zap } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";

interface NavItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tab: string;
  ocid: string;
}

interface Props {
  title: string;
  subtitle?: string;
  navItems: NavItem[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  children: ReactNode;
  statusBanner?: ReactNode;
}

export default function DashboardLayout({
  title,
  subtitle,
  navItems,
  activeTab,
  onTabChange,
  children,
  statusBanner,
}: Props) {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <div className="min-h-screen bg-background flex pt-16">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 sidebar-glass fixed left-0 top-16 bottom-0">
        {/* Brand */}
        <div className="p-6 border-b border-sidebar-border">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-sidebar-primary flex items-center justify-center">
              <Zap
                className="w-3.5 h-3.5"
                style={{ color: "oklch(0.12 0 0)" }}
              />
            </div>
            <span className="font-display font-bold text-sidebar-foreground text-base">
              SWIFT
              <span style={{ color: "oklch(var(--sidebar-primary))" }}>
                RIDE
              </span>
            </span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.tab;
            return (
              <button
                type="button"
                key={item.tab}
                data-ocid={item.ocid}
                onClick={() => onTabChange(item.tab)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                }`}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                {item.label}
                {isActive && (
                  <motion.div
                    layoutId={`sidebar-indicator-${currentPath}`}
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-sidebar-primary-foreground"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-sidebar-border">
          <p className="text-xs text-sidebar-foreground/30 text-center">
            © {new Date().getFullYear()} SwiftRide
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        {/* Mobile Tab Bar */}
        <div className="md:hidden sticky top-16 z-10 bg-card border-b border-border flex overflow-x-auto">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.tab}
              data-ocid={item.ocid}
              onClick={() => onTabChange(item.tab)}
              className={`flex-1 min-w-[80px] flex flex-col items-center gap-1 py-3 text-xs font-medium transition-colors ${
                activeTab === item.tab
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>

        {/* Page Header */}
        <div className="bg-card border-b border-border px-6 py-5">
          <h1 className="text-2xl font-display font-bold text-foreground">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>
          )}
        </div>

        {statusBanner && <div className="px-6 pt-4">{statusBanner}</div>}

        {/* Content */}
        <main className="flex-1 p-4 sm:p-6">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
