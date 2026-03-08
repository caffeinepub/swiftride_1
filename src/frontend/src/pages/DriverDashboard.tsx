import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  Bike,
  Car,
  CheckCircle,
  Clock,
  History,
  Home,
  IndianRupee,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  PlayCircle,
  Star,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { DriverStatus, RideStatus, VehicleType } from "../backend.d";
import DashboardLayout from "../components/DashboardLayout";
import RideStatusBadge from "../components/RideStatusBadge";
import { useAuth } from "../hooks/useAuth";
import {
  useAcceptRide,
  useCompleteRide,
  useGetActiveRide,
  useGetDriverProfile,
  useGetRideHistory,
  useGetZones,
  useStartRide,
  useUpdateDriverAvailability,
} from "../hooks/useQueries";

type Tab = "home" | "history" | "profile";

const NAV_ITEMS = [
  { label: "Home", icon: Home, tab: "home", ocid: "driver.home_tab" },
  {
    label: "Ride History",
    icon: History,
    tab: "history",
    ocid: "driver.history_tab",
  },
  { label: "Profile", icon: User, tab: "profile", ocid: "driver.profile_tab" },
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
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function DriverDashboard() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>("home");

  const { data: profile, isLoading: profileLoading } = useGetDriverProfile();
  const { data: zones = [] } = useGetZones();
  const { data: activeRide, isLoading: activeRideLoading } = useGetActiveRide();
  const { data: rideHistory = [], isLoading: historyLoading } =
    useGetRideHistory();

  const updateAvailability = useUpdateDriverAvailability();
  const acceptRide = useAcceptRide();
  const startRide = useStartRide();
  const completeRide = useCompleteRide();

  if (!isAuthenticated) {
    navigate({ to: "/auth" });
    return null;
  }
  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  if (!profile) {
    navigate({ to: "/auth" });
    return null;
  }

  const isPending = profile.status === DriverStatus.Pending;
  const isSuspended = profile.status === DriverStatus.Suspended;
  const isApproved = profile.status === DriverStatus.Approved;

  const handleToggleAvailability = async (checked: boolean) => {
    try {
      await updateAvailability.mutateAsync(checked);
      toast.success(checked ? "You're now online" : "You're now offline");
    } catch {
      toast.error("Failed to update availability");
    }
  };

  const handleAcceptRide = async (rideId: string) => {
    try {
      await acceptRide.mutateAsync(rideId);
      toast.success("Ride accepted! Head to the pickup location.");
    } catch {
      toast.error("Failed to accept ride");
    }
  };

  const handleStartRide = async (rideId: string) => {
    try {
      await startRide.mutateAsync(rideId);
      toast.success("Ride started! Have a safe trip.");
    } catch {
      toast.error("Failed to start ride");
    }
  };

  const handleCompleteRide = async (rideId: string) => {
    try {
      await completeRide.mutateAsync(rideId);
      toast.success("Ride completed! Earnings updated.");
    } catch {
      toast.error("Failed to complete ride");
    }
  };

  const getZoneName = (id: string) => {
    const z = zones.find((z) => z.id === id);
    return z ? `${z.name}, ${z.city}` : id;
  };

  const statusBanner = (
    <>
      {isPending && (
        <Alert
          className="border-yellow-300/50 bg-yellow-50 dark:bg-yellow-950/20"
          data-ocid="driver.pending_status.card"
        >
          <Clock className="h-4 w-4 text-yellow-600" />
          <AlertTitle className="text-yellow-800 dark:text-yellow-300">
            Account Under Review
          </AlertTitle>
          <AlertDescription className="text-yellow-700 dark:text-yellow-400">
            Your driver application is pending admin approval. You'll be
            notified once approved.
          </AlertDescription>
        </Alert>
      )}
      {isSuspended && (
        <Alert variant="destructive" data-ocid="driver.suspended_status.card">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Account Suspended</AlertTitle>
          <AlertDescription>
            Your account has been suspended. Please contact support for
            assistance.
          </AlertDescription>
        </Alert>
      )}
    </>
  );

  return (
    <DashboardLayout
      title="Driver Dashboard"
      subtitle={`Welcome, ${profile.name}`}
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={(t) => setActiveTab(t as Tab)}
      statusBanner={statusBanner}
    >
      {/* ── Home Tab ──────────────────────────────────────── */}
      {activeTab === "home" && (
        <div className="max-w-2xl space-y-6">
          {/* Earnings Summary */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-card border border-border rounded-xl p-4 text-center">
              <IndianRupee className="w-5 h-5 text-green-500 mx-auto mb-2" />
              <div className="text-xl font-display font-bold text-foreground">
                {formatFare(profile.totalEarnings)}
              </div>
              <div className="text-xs text-muted-foreground">
                Total Earnings
              </div>
            </div>
            <div className="bg-card border border-border rounded-xl p-4 text-center">
              <Star className="w-5 h-5 text-brand-amber mx-auto mb-2 fill-brand-amber" />
              <div className="text-xl font-display font-bold text-foreground">
                {profile.averageRating.toFixed(1)}
              </div>
              <div className="text-xs text-muted-foreground">Avg Rating</div>
            </div>
            <div className="bg-card border border-border rounded-xl p-4 text-center">
              <Car className="w-5 h-5 text-primary mx-auto mb-2" />
              <div className="text-xl font-display font-bold text-foreground">
                {Number(profile.totalRatings)}
              </div>
              <div className="text-xs text-muted-foreground">Trips Rated</div>
            </div>
          </div>

          {/* Online/Offline Toggle */}
          {isApproved && (
            <div className="bg-card border border-border rounded-xl p-5 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-foreground">
                  Availability Status
                </h3>
                <p className="text-sm text-muted-foreground">
                  {profile.isAvailable
                    ? "You're online and accepting rides"
                    : "You're offline"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div
                  className={`w-2.5 h-2.5 rounded-full ${profile.isAvailable ? "bg-green-500 animate-pulse-soft" : "bg-muted-foreground"}`}
                />
                <Switch
                  data-ocid="driver.availability_toggle"
                  checked={profile.isAvailable}
                  onCheckedChange={handleToggleAvailability}
                  disabled={updateAvailability.isPending}
                />
                <Label className="text-sm font-medium min-w-[50px]">
                  {profile.isAvailable ? "Online" : "Offline"}
                </Label>
              </div>
            </div>
          )}

          {/* Active Ride / Pending Request */}
          {isApproved && (
            <div>
              {activeRideLoading ? (
                <Skeleton
                  className="h-40 rounded-xl"
                  data-ocid="driver.ride.loading_state"
                />
              ) : activeRide ? (
                <motion.div
                  key={activeRide.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-card border border-border rounded-xl p-5"
                  data-ocid="driver.active_ride.card"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display font-bold text-lg">
                      Ride Request
                    </h3>
                    <RideStatusBadge status={activeRide.status} />
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-start gap-2 text-sm">
                      <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground">
                          Pickup
                        </div>
                        <div className="font-medium">
                          {activeRide.pickupAddress}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {getZoneName(activeRide.pickupZoneId)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <MapPin className="w-3 h-3 text-red-500" />
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground">
                          Drop
                        </div>
                        <div className="font-medium">
                          {activeRide.dropAddress}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {getZoneName(activeRide.dropZoneId)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-4 pt-3 border-t border-border">
                    <Badge variant="outline">
                      {VEHICLE_LABELS[activeRide.vehicleType]}
                    </Badge>
                    <div className="ml-auto font-bold text-foreground">
                      {formatFare(activeRide.estimatedFare)}
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    {activeRide.status === RideStatus.Searching && (
                      <motion.div
                        key="accept"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <Button
                          className="w-full bg-green-500 hover:bg-green-600 text-white font-bold"
                          data-ocid="driver.accept_ride_button"
                          onClick={() => handleAcceptRide(activeRide.id)}
                          disabled={acceptRide.isPending}
                        >
                          {acceptRide.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          ) : (
                            <CheckCircle className="w-4 h-4 mr-2" />
                          )}
                          Accept Ride
                        </Button>
                      </motion.div>
                    )}
                    {activeRide.status === RideStatus.DriverAssigned && (
                      <motion.div
                        key="start"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <Button
                          className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
                          data-ocid="driver.start_ride_button"
                          onClick={() => handleStartRide(activeRide.id)}
                          disabled={startRide.isPending}
                        >
                          {startRide.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          ) : (
                            <PlayCircle className="w-4 h-4 mr-2" />
                          )}
                          Start Ride
                        </Button>
                      </motion.div>
                    )}
                    {activeRide.status === RideStatus.InProgress && (
                      <motion.div
                        key="complete"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <Button
                          className="w-full bg-brand-amber text-black hover:bg-brand-amber-light font-bold amber-glow"
                          data-ocid="driver.complete_ride_button"
                          onClick={() => handleCompleteRide(activeRide.id)}
                          disabled={completeRide.isPending}
                        >
                          {completeRide.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          ) : (
                            <CheckCircle className="w-4 h-4 mr-2" />
                          )}
                          Complete Ride
                        </Button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ) : profile.isAvailable ? (
                <div
                  data-ocid="driver.no_ride.card"
                  className="bg-muted/40 border border-dashed border-border rounded-xl p-10 text-center"
                >
                  <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
                    <Navigation className="w-7 h-7 text-muted-foreground" />
                  </div>
                  <p className="font-semibold text-foreground mb-1">
                    Waiting for rides...
                  </p>
                  <p className="text-sm text-muted-foreground">
                    You'll receive requests from riders in your zone
                  </p>
                </div>
              ) : (
                <div
                  data-ocid="driver.offline.card"
                  className="bg-muted/40 border border-dashed border-border rounded-xl p-10 text-center"
                >
                  <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
                    <Bike className="w-7 h-7 text-muted-foreground" />
                  </div>
                  <p className="font-semibold text-foreground mb-1">
                    You're offline
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Toggle the switch above to start accepting rides
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── History Tab ────────────────────────────────────── */}
      {activeTab === "history" && (
        <div className="space-y-4">
          <h3 className="font-display font-semibold text-lg">
            Completed Rides
          </h3>
          {historyLoading ? (
            <div className="space-y-3" data-ocid="driver.history.loading_state">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full rounded-xl" />
              ))}
            </div>
          ) : rideHistory.length === 0 ? (
            <div
              data-ocid="driver.history.empty_state"
              className="flex flex-col items-center justify-center py-16 text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <History className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">
                No rides yet
              </h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                Your completed rides will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {rideHistory.map((ride, i) => (
                <motion.div
                  key={ride.id}
                  data-ocid={`driver.history.item.${i + 1}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <RideStatusBadge status={ride.status} />
                      <span className="text-xs text-muted-foreground">
                        {formatDate(ride.requestedAt)}
                      </span>
                    </div>
                    <div className="text-sm font-medium truncate">
                      {getZoneName(ride.pickupZoneId)} →{" "}
                      {getZoneName(ride.dropZoneId)}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5 truncate">
                      {ride.pickupAddress} → {ride.dropAddress}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <Badge variant="outline">
                      {VEHICLE_LABELS[ride.vehicleType]}
                    </Badge>
                    <div className="text-right">
                      <div className="font-bold text-foreground">
                        {formatFare(ride.actualFare ?? ride.estimatedFare)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        earned
                      </div>
                    </div>
                    {ride.driverRating !== undefined && (
                      <div className="flex items-center gap-1 text-xs text-brand-amber font-semibold">
                        <Star className="w-3.5 h-3.5 fill-brand-amber" />
                        {Number(ride.driverRating)}/5
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Profile Tab ────────────────────────────────────── */}
      {activeTab === "profile" && (
        <div className="max-w-md">
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-brand-navy flex items-center justify-center">
                <Car className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-foreground">
                  {profile.name}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <Badge
                    variant={
                      isApproved
                        ? "default"
                        : isSuspended
                          ? "destructive"
                          : "secondary"
                    }
                    className={isApproved ? "bg-green-500 text-white" : ""}
                  >
                    {profile.status}
                  </Badge>
                  <div className="flex items-center gap-1 text-xs text-brand-amber">
                    <Star className="w-3 h-3 fill-brand-amber" />
                    {profile.averageRating.toFixed(1)}
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">Phone</div>
                  <div className="text-sm font-medium">{profile.phone}</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Car className="w-4 h-4 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">Vehicle</div>
                  <div className="text-sm font-medium">
                    {VEHICLE_LABELS[profile.vehicleType]}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Navigation className="w-4 h-4 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">
                    License Plate
                  </div>
                  <div className="text-sm font-mono font-bold tracking-widest">
                    {profile.licensePlate}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">
                    Operating Zone
                  </div>
                  <div className="text-sm font-medium">
                    {getZoneName(profile.zoneId)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <IndianRupee className="w-4 h-4 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">
                    Total Earnings
                  </div>
                  <div className="text-sm font-bold text-green-600">
                    {formatFare(profile.totalEarnings)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">
                    Member Since
                  </div>
                  <div className="text-sm font-medium">
                    {new Date(
                      Number(profile.createdAt) / 1_000_000,
                    ).toLocaleDateString("en-IN", {
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
