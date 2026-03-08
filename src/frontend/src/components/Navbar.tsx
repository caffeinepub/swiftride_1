import { Button } from "@/components/ui/button";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronRight, LogIn, LogOut, Menu, X, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { UserRole } from "../backend.d";
import { useAuth } from "../hooks/useAuth";
import { useGetRiderRole, useIsCallerAdmin } from "../hooks/useQueries";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const { isAuthenticated, login, logout, isLoggingIn, isInitializing } =
    useAuth();
  const { data: role } = useGetRiderRole();
  const { data: isAdmin } = useIsCallerAdmin();

  const isLanding = currentPath === "/";

  const navLinks: { to: string; label: string; ocid: string }[] = [];
  if (isAdmin) {
    navLinks.push({ to: "/admin", label: "Admin", ocid: "nav.admin_link" });
  }
  if (role === UserRole.Rider) {
    navLinks.push({ to: "/rider", label: "My Rides", ocid: "nav.rider_link" });
  }
  if (role === UserRole.Driver) {
    navLinks.push({
      to: "/driver",
      label: "Driver Panel",
      ocid: "nav.driver_link",
    });
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isLanding ? "nav-blur" : "bg-card border-b border-border shadow-xs"
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            data-ocid="nav.home_link"
            className="flex items-center gap-2 group"
          >
            <div className="w-8 h-8 rounded-lg bg-brand-amber flex items-center justify-center amber-glow transition-all group-hover:scale-105">
              <Zap className="w-4 h-4 text-white fill-white" />
            </div>
            <span
              className={`font-display font-bold text-xl tracking-tight ${isLanding ? "text-white" : "text-foreground"}`}
            >
              SWIFT<span className="text-gradient">RIDE</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                data-ocid={link.ocid}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentPath === link.to
                    ? "bg-primary/10 text-primary"
                    : isLanding
                      ? "text-white/80 hover:text-white hover:bg-white/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Auth Actions */}
          <div className="hidden md:flex items-center gap-3">
            {!isAuthenticated ? (
              <Button
                onClick={login}
                data-ocid="nav.login_button"
                disabled={isLoggingIn || isInitializing}
                size="sm"
                className="bg-brand-amber text-black hover:bg-brand-amber-light font-semibold amber-glow"
              >
                <LogIn className="w-4 h-4 mr-1.5" />
                {isLoggingIn ? "Connecting..." : "Sign In"}
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                {!role && !isAdmin && (
                  <Button
                    asChild
                    size="sm"
                    className="bg-brand-amber text-black hover:bg-brand-amber-light font-semibold"
                  >
                    <Link to="/auth">
                      Get Started <ChevronRight className="w-3.5 h-3.5 ml-1" />
                    </Link>
                  </Button>
                )}
                <Button
                  onClick={logout}
                  data-ocid="nav.logout_button"
                  variant="ghost"
                  size="sm"
                  className={
                    isLanding
                      ? "text-white/80 hover:text-white hover:bg-white/10"
                      : ""
                  }
                >
                  <LogOut className="w-4 h-4 mr-1.5" />
                  Sign Out
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className={`md:hidden p-2 rounded-md transition-colors ${
              isLanding
                ? "text-white hover:bg-white/10"
                : "text-foreground hover:bg-muted"
            }`}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/10 bg-brand-dark"
          >
            <div className="container mx-auto px-4 py-4 flex flex-col gap-2">
              <Link
                to="/"
                data-ocid="nav.home_link"
                className="px-4 py-2 rounded-md text-white/80 hover:text-white hover:bg-white/10 text-sm font-medium transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                Home
              </Link>
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  data-ocid={link.ocid}
                  className="px-4 py-2 rounded-md text-white/80 hover:text-white hover:bg-white/10 text-sm font-medium transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-2 border-t border-white/10">
                {!isAuthenticated ? (
                  <Button
                    onClick={() => {
                      login();
                      setMobileOpen(false);
                    }}
                    data-ocid="nav.login_button"
                    className="w-full bg-brand-amber text-black hover:bg-brand-amber-light font-semibold"
                    disabled={isLoggingIn}
                  >
                    <LogIn className="w-4 h-4 mr-1.5" />
                    Sign In
                  </Button>
                ) : (
                  <Button
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    data-ocid="nav.logout_button"
                    variant="outline"
                    className="w-full border-white/20 text-white hover:bg-white/10"
                  >
                    <LogOut className="w-4 h-4 mr-1.5" />
                    Sign Out
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
