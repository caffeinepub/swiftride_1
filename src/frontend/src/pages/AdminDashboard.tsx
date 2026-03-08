import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity,
  Ban,
  Car,
  CheckCircle,
  Loader2,
  MapPin,
  Shield,
  Star,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { DriverStatus, RideStatus, VehicleType } from "../backend.d";
import DashboardLayout from "../components/DashboardLayout";
import RideStatusBadge from "../components/RideStatusBadge";
import { useAuth } from "../hooks/useAuth";
import {
  useApproveDriver,
  useGetAllDrivers,
  useGetAllRides,
  useGetZones,
  useIsCallerAdmin,
  useSuspendDriver,
} from "../hooks/useQueries";

type Tab = "drivers" | "rides";

const NAV_ITEMS = [
  { label: "Drivers", icon: Users, tab: "drivers", ocid: "admin.drivers_tab" },
  { label: "Rides", icon: Car, tab: "rides", ocid: "admin.rides_tab" },
];

const VEHICLE_LABELS: Record<VehicleType, string> = {
  [VehicleType.Bike]: "🏍️ Bike",
  [VehicleType.Auto]: "🛺 Auto",
  [VehicleType.Cab]: "🚗 Cab",
};

function formatFare(fare: bigint) {
  return `₹${Number(fare).toLocaleString("en-IN")}`;
}

function formatDate(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function truncatePrincipal(p: { toString(): string }) {
  const s = p.toString();
  return s.length > 12 ? `${s.slice(0, 6)}...${s.slice(-4)}` : s;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>("drivers");

  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const {
    data: allDrivers = [],
    isLoading: driversLoading,
    refetch: refetchDrivers,
  } = useGetAllDrivers();
  const { data: allRides = [], isLoading: ridesLoading } = useGetAllRides();
  const { data: zones = [] } = useGetZones();

  const approveDriver = useApproveDriver();
  const suspendDriver = useSuspendDriver();

  if (!isAuthenticated) {
    navigate({ to: "/auth" });
    return null;
  }
  if (adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  if (!isAdmin) {
    navigate({ to: "/" });
    return null;
  }

  const handleApprove = async (driverId: string) => {
    try {
      await approveDriver.mutateAsync(driverId);
      toast.success("Driver approved successfully");
      refetchDrivers();
    } catch {
      toast.error("Failed to approve driver");
    }
  };

  const handleSuspend = async (driverId: string) => {
    try {
      await suspendDriver.mutateAsync(driverId);
      toast.success("Driver suspended");
      refetchDrivers();
    } catch {
      toast.error("Failed to suspend driver");
    }
  };

  const getZoneName = (id: string) => {
    const z = zones.find((z) => z.id === id);
    return z ? `${z.name}, ${z.city}` : id;
  };

  const totalApproved = allDrivers.filter(
    (d) => d.status === DriverStatus.Approved,
  ).length;
  const totalPending = allDrivers.filter(
    (d) => d.status === DriverStatus.Pending,
  ).length;

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Platform overview and management"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={(t) => setActiveTab(t as Tab)}
    >
      {/* Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: "Total Drivers",
            value: allDrivers.length,
            icon: Users,
            color: "text-chart-2",
          },
          {
            label: "Approved",
            value: totalApproved,
            icon: CheckCircle,
            color: "text-green-500",
          },
          {
            label: "Pending Review",
            value: totalPending,
            icon: Shield,
            color: "text-chart-1",
          },
          {
            label: "Total Rides",
            value: allRides.length,
            icon: Activity,
            color: "text-chart-3",
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-card border border-border rounded-xl p-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
              <span className="text-xs text-muted-foreground">
                {stat.label}
              </span>
            </div>
            <div className="text-2xl font-display font-bold text-foreground">
              {stat.value}
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── Drivers Tab ──────────────────────────────────── */}
      {activeTab === "drivers" && (
        <div>
          <h3 className="font-display font-semibold text-lg mb-4">
            All Drivers
          </h3>
          {driversLoading ? (
            <div className="space-y-2" data-ocid="admin.drivers.loading_state">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-14 rounded-lg" />
              ))}
            </div>
          ) : allDrivers.length === 0 ? (
            <div
              data-ocid="admin.drivers.empty_state"
              className="flex flex-col items-center py-16 text-center"
            >
              <Users className="w-12 h-12 text-muted-foreground mb-3" />
              <p className="font-semibold text-foreground">
                No drivers registered yet
              </p>
            </div>
          ) : (
            <div
              className="rounded-xl border border-border overflow-hidden bg-card"
              data-ocid="admin.drivers.table"
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Driver</TableHead>
                      <TableHead>Zone</TableHead>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allDrivers.map((driver, i) => (
                      <TableRow
                        key={driver.userId.toString()}
                        data-ocid={`admin.drivers.row.${i + 1}`}
                        className="hover:bg-muted/30 transition-colors"
                      >
                        <TableCell>
                          <div>
                            <div className="font-medium text-foreground">
                              {driver.name}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {driver.phone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5 text-sm">
                            <MapPin className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                            <span className="text-muted-foreground">
                              {getZoneName(driver.zoneId)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">
                            {VEHICLE_LABELS[driver.vehicleType]}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              driver.status === DriverStatus.Approved
                                ? "default"
                                : driver.status === DriverStatus.Suspended
                                  ? "destructive"
                                  : "secondary"
                            }
                            className={
                              driver.status === DriverStatus.Approved
                                ? "bg-green-500 text-white"
                                : ""
                            }
                          >
                            {driver.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            <Star className="w-3.5 h-3.5 text-brand-amber fill-brand-amber" />
                            <span>{driver.averageRating.toFixed(1)}</span>
                            <span className="text-muted-foreground text-xs">
                              ({Number(driver.totalRatings)})
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {driver.status !== DriverStatus.Approved && (
                              <Button
                                size="sm"
                                data-ocid={`admin.approve_button.${i + 1}`}
                                onClick={() =>
                                  handleApprove(driver.userId.toString())
                                }
                                disabled={approveDriver.isPending}
                                className="bg-green-500 hover:bg-green-600 text-white text-xs h-7 px-3"
                              >
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Approve
                              </Button>
                            )}
                            {driver.status !== DriverStatus.Suspended && (
                              <Button
                                size="sm"
                                variant="destructive"
                                data-ocid={`admin.suspend_button.${i + 1}`}
                                onClick={() =>
                                  handleSuspend(driver.userId.toString())
                                }
                                disabled={suspendDriver.isPending}
                                className="text-xs h-7 px-3"
                              >
                                <Ban className="w-3 h-3 mr-1" />
                                Suspend
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Rides Tab ────────────────────────────────────── */}
      {activeTab === "rides" && (
        <div>
          <h3 className="font-display font-semibold text-lg mb-4">All Rides</h3>
          {ridesLoading ? (
            <div className="space-y-2" data-ocid="admin.rides.loading_state">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-14 rounded-lg" />
              ))}
            </div>
          ) : allRides.length === 0 ? (
            <div
              data-ocid="admin.rides.empty_state"
              className="flex flex-col items-center py-16 text-center"
            >
              <Car className="w-12 h-12 text-muted-foreground mb-3" />
              <p className="font-semibold text-foreground">
                No rides recorded yet
              </p>
            </div>
          ) : (
            <div
              className="rounded-xl border border-border overflow-hidden bg-card"
              data-ocid="admin.rides.table"
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Ride ID</TableHead>
                      <TableHead>Rider</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Fare</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allRides.map((ride, i) => (
                      <TableRow
                        key={ride.id}
                        data-ocid={`admin.rides.row.${i + 1}`}
                        className="hover:bg-muted/30 transition-colors"
                      >
                        <TableCell>
                          <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">
                            {ride.id.slice(0, 8)}...
                          </code>
                        </TableCell>
                        <TableCell>
                          <div className="text-xs text-muted-foreground font-mono">
                            {truncatePrincipal(ride.riderId)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div className="text-foreground font-medium text-xs">
                              {getZoneName(ride.pickupZoneId)}
                            </div>
                            <div className="text-muted-foreground text-xs">
                              → {getZoneName(ride.dropZoneId)}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">
                            {VEHICLE_LABELS[ride.vehicleType]}
                          </span>
                        </TableCell>
                        <TableCell>
                          <RideStatusBadge status={ride.status} />
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold text-foreground">
                            {formatFare(ride.actualFare ?? ride.estimatedFare)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {formatDate(ride.requestedAt)}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
