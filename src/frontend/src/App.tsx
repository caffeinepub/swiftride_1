import { Toaster } from "@/components/ui/sonner";
import {
  Link,
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import Navbar from "./components/Navbar";
import AdminDashboard from "./pages/AdminDashboard";
import AuthPage from "./pages/AuthPage";
import DriverDashboard from "./pages/DriverDashboard";
import DriverMatchingPage from "./pages/DriverMatchingPage";
import LandingPage from "./pages/LandingPage";
import RideConfirmationPage from "./pages/RideConfirmationPage";
import RideTrackingPage from "./pages/RideTrackingPage";
import RiderDashboard from "./pages/RiderDashboard";

// Export navigation helpers for use in components
export { Link, useNavigate, useRouterState };

const rootRoute = createRootRoute({
  component: () => (
    <div className="min-h-screen bg-background font-body">
      <Navbar />
      <Outlet />
      <Toaster richColors position="top-right" />
    </div>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: LandingPage,
});

const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/auth",
  component: AuthPage,
});

const riderRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/rider",
  component: RiderDashboard,
});

const driverRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/driver",
  component: DriverDashboard,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminDashboard,
});

const matchingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/matching",
  component: DriverMatchingPage,
});

const trackingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tracking",
  component: RideTrackingPage,
});

const confirmationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/confirmation",
  component: RideConfirmationPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  authRoute,
  riderRoute,
  driverRoute,
  adminRoute,
  matchingRoute,
  trackingRoute,
  confirmationRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
