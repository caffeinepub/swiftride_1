import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import {
  Car,
  Clock,
  History,
  IndianRupee,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Star,
  User,
  XCircle,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { RideStatus, VehicleType } from "../backend.d";
import DashboardLayout from "../components/DashboardLayout";
import RideStatusBadge from "../components/RideStatusBadge";
import { useAuth } from "../hooks/useAuth";
import {
  useCancelRide,
  useGetActiveRide,
  useGetEstimatedFare,
  useGetRideHistory,
  useGetRiderProfile,
  useGetZones,
  useRequestRide,
  useSubmitRating,
} from "../hooks/useQueries";

type Tab = "book" | "history" | "profile";

const NAV_ITEMS = [
  { label: "Book a Ride", icon: Car, tab: "book", ocid: "rider.book_tab" },
  {
    label: "Ride History",
    icon: History,
    tab: "history",
    ocid: "rider.history_tab",
  },
  { label: "Profile", icon: User, tab: "profile", ocid: "rider.profile_tab" },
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

export default function RiderDashboard() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>("book");

  // Booking form
  const [pickupZone, setPickupZone] = useState("");
  const [dropZone, setDropZone] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [dropAddress, setDropAddress] = useState("");
  const [vehicleType, setVehicleType] = useState<VehicleType | "">("");
  const [fareEstimate, setFareEstimate] = useState<bigint | null>(null);

  // Rating
  const [ratingOpen, setRatingOpen] = useState(false);
  const [ratingStars, setRatingStars] = useState(5);
  const [ratedRideId, setRatedRideId] = useState<string | null>(null);

  const { data: profile, isLoading: profileLoading } = useGetRiderProfile();
  const { data: zones = [], isLoading: zonesLoading } = useGetZones();
  const { data: activeRide } = useGetActiveRide();
  const { data: rideHistory = [], isLoading: historyLoading } =
    useGetRideHistory();

  const requestRide = useRequestRide();
  const getEstimatedFare = useGetEstimatedFare();
  const cancelRide = useCancelRide();
  const submitRating = useSubmitRating();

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

  const handleEstimateFare = async () => {
    if (!pickupZone || !dropZone || !vehicleType) {
      toast.error("Please select pickup zone, drop zone, and vehicle type");
      return;
    }
    try {
      const est = await getEstimatedFare.mutateAsync({
        pickupZoneId: pickupZone,
        dropZoneId: dropZone,
        vehicleType: vehicleType as VehicleType,
      });
      setFareEstimate(est);
    } catch {
      toast.error("Could not estimate fare");
    }
  };

  const handleBookRide = async () => {
    if (
      !pickupZone ||
      !dropZone ||
      !pickupAddress ||
      !dropAddress ||
      !vehicleType
    ) {
      toast.error("Please fill in all booking fields");
      return;
    }
    try {
      await requestRide.mutateAsync({
        pickupZoneId: pickupZone,
        dropZoneId: dropZone,
        pickupAddress,
        dropAddress,
        vehicleType: vehicleType as VehicleType,
      });
      toast.success("Ride booked! Searching for nearby drivers...");
      // Store ride details for the tracking/matching pages
      localStorage.setItem(
        "swiftride_ride_details",
        JSON.stringify({
          pickup: pickupAddress,
          drop: dropAddress,
          vehicle: vehicleType,
          pickupZone,
          dropZone,
        }),
      );
      setPickupZone("");
      setDropZone("");
      setPickupAddress("");
      setDropAddress("");
      setVehicleType("");
      setFareEstimate(null);
      navigate({ to: "/matching" });
    } catch {
      toast.error("Failed to book ride. Please try again.");
    }
  };

  const handleCancelRide = async () => {
    if (!activeRide) return;
    try {
      await cancelRide.mutateAsync(activeRide.id);
      toast.success("Ride cancelled");
    } catch {
      toast.error("Failed to cancel ride");
    }
  };

  const handleSubmitRating = async () => {
    if (!ratedRideId) return;
    try {
      await submitRating.mutateAsync({
        rideId: ratedRideId,
        stars: BigInt(ratingStars),
      });
      toast.success("Thanks for your rating!");
      setRatingOpen(false);
      setRatedRideId(null);
    } catch {
      toast.error("Failed to submit rating");
    }
  };

  const openRatingForRide = (rideId: string) => {
    setRatedRideId(rideId);
    setRatingStars(5);
    setRatingOpen(true);
  };

  const getZoneName = (id: string) => {
    const z = zones.find((z) => z.id === id);
    return z ? `${z.name}, ${z.city}` : id;
  };

  const hasActiveRide =
    activeRide &&
    activeRide.status !== RideStatus.Completed &&
    activeRide.status !== RideStatus.Cancelled;

  return (
    <DashboardLayout
      title="Rider Dashboard"
      subtitle={`Welcome back, ${profile.name}`}
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={(t) => setActiveTab(t as Tab)}
    >
      {/* ── Book Tab ───────────────────────────────────────── */}
      {activeTab === "book" && (
        <div className="max-w-2xl space-y-6">
          {/* Active Ride Card */}
          <AnimatePresence mode="wait">
            {hasActiveRide && (
              <motion.div
                key="active-ride"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="bg-card border border-border rounded-xl p-5 shadow-brand"
                data-ocid="rider.active_ride.card"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold text-lg">
                    Active Ride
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
                      <div className="text-xs text-muted-foreground">Drop</div>
                      <div className="font-medium">
                        {activeRide.dropAddress}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {getZoneName(activeRide.dropZoneId)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border">
                  <div className="text-sm">
                    <span className="text-muted-foreground">Est. Fare: </span>
                    <span className="font-bold text-foreground">
                      {formatFare(activeRide.estimatedFare)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {VEHICLE_LABELS[activeRide.vehicleType]}
                    </Badge>
                    {(activeRide.status === RideStatus.Searching ||
                      activeRide.status === RideStatus.DriverAssigned) && (
                      <Button
                        variant="destructive"
                        size="sm"
                        data-ocid="rider.cancel_ride_button"
                        onClick={handleCancelRide}
                        disabled={cancelRide.isPending}
                      >
                        {cancelRide.isPending ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 mr-1" />
                        )}
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>

                {activeRide.status === RideStatus.Searching && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-chart-1" />
                    Searching for a driver in your zone...
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Completed Ride - Rating Prompt */}
          <AnimatePresence>
            {activeRide &&
              activeRide.status === RideStatus.Completed &&
              !activeRide.driverRating && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-xl p-5"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                      <Zap className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-green-800 dark:text-green-300">
                        Ride Completed!
                      </p>
                      <p className="text-sm text-green-600 dark:text-green-500">
                        Fare:{" "}
                        {formatFare(
                          activeRide.actualFare ?? activeRide.estimatedFare,
                        )}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      className="ml-auto bg-brand-amber text-black hover:bg-brand-amber-light amber-glow"
                      onClick={() => openRatingForRide(activeRide.id)}
                    >
                      <Star className="w-3.5 h-3.5 mr-1" />
                      Rate Driver
                    </Button>
                  </div>
                </motion.div>
              )}
          </AnimatePresence>

          {/* Booking Form — shown only when no active ride */}
          {!hasActiveRide && (
            <div className="bg-card border border-border rounded-xl p-6">
              <h3 className="font-display font-bold text-lg mb-5 flex items-center gap-2">
                <Navigation className="w-5 h-5 text-brand-amber" />
                Book a New Ride
              </h3>

              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <Label className="text-sm font-medium mb-1.5 block">
                    Pickup Zone
                  </Label>
                  <Select value={pickupZone} onValueChange={setPickupZone}>
                    <SelectTrigger data-ocid="rider.pickup_zone_select">
                      <SelectValue
                        placeholder={
                          zonesLoading ? "Loading..." : "Select pickup zone"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {zones.map((z) => (
                        <SelectItem key={z.id} value={z.id}>
                          {z.name} — {z.city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm font-medium mb-1.5 block">
                    Drop Zone
                  </Label>
                  <Select value={dropZone} onValueChange={setDropZone}>
                    <SelectTrigger data-ocid="rider.drop_zone_select">
                      <SelectValue
                        placeholder={
                          zonesLoading ? "Loading..." : "Select drop zone"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {zones.map((z) => (
                        <SelectItem key={z.id} value={z.id}>
                          {z.name} — {z.city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <Label className="text-sm font-medium mb-1.5 block">
                    Pickup Address
                  </Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      data-ocid="rider.pickup_input"
                      placeholder="Enter pickup address"
                      value={pickupAddress}
                      onChange={(e) => setPickupAddress(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium mb-1.5 block">
                    Drop Address
                  </Label>
                  <div className="relative">
                    <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      data-ocid="rider.drop_input"
                      placeholder="Enter drop address"
                      value={dropAddress}
                      onChange={(e) => setDropAddress(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>

              <div className="mb-5">
                <Label className="text-sm font-medium mb-1.5 block">
                  Vehicle Type
                </Label>
                <Select
                  value={vehicleType}
                  onValueChange={(v) => {
                    setVehicleType(v as VehicleType);
                    setFareEstimate(null);
                  }}
                >
                  <SelectTrigger
                    data-ocid="rider.vehicle_select"
                    className="w-full sm:w-64"
                  >
                    <SelectValue placeholder="Select vehicle type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={VehicleType.Bike}>
                      🏍️ Bike — Fastest, cheapest
                    </SelectItem>
                    <SelectItem value={VehicleType.Auto}>
                      🛺 Auto — Comfortable, affordable
                    </SelectItem>
                    <SelectItem value={VehicleType.Cab}>
                      🚗 Cab — Premium, spacious
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {fareEstimate !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 p-3.5 mb-4 rounded-lg bg-brand-amber/10 border border-brand-amber/20"
                >
                  <IndianRupee className="w-5 h-5 text-brand-amber" />
                  <div>
                    <div className="text-xs text-muted-foreground">
                      Estimated Fare
                    </div>
                    <div className="font-bold text-foreground text-lg">
                      {formatFare(fareEstimate)}
                    </div>
                  </div>
                </motion.div>
              )}

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  data-ocid="rider.estimate_button"
                  onClick={handleEstimateFare}
                  disabled={getEstimatedFare.isPending}
                  className="flex-1"
                >
                  {getEstimatedFare.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <IndianRupee className="w-4 h-4 mr-2" />
                  )}
                  Get Fare Estimate
                </Button>
                <Button
                  data-ocid="rider.book_button"
                  onClick={handleBookRide}
                  disabled={requestRide.isPending}
                  className="flex-1 bg-brand-amber text-black hover:bg-brand-amber-light font-bold amber-glow"
                >
                  {requestRide.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Car className="w-4 h-4 mr-2" />
                  )}
                  Book Ride
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── History Tab ────────────────────────────────────── */}
      {activeTab === "history" && (
        <div className="space-y-4">
          <h3 className="font-display font-semibold text-lg">Your Rides</h3>
          {historyLoading ? (
            <div className="space-y-3" data-ocid="rider.history.loading_state">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full rounded-xl" />
              ))}
            </div>
          ) : rideHistory.length === 0 ? (
            <div
              data-ocid="rider.history.empty_state"
              className="flex flex-col items-center justify-center py-16 text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <History className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">
                No rides yet
              </h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                Your completed rides will appear here. Book your first ride!
              </p>
              <Button
                className="mt-4 bg-brand-amber text-black hover:bg-brand-amber-light amber-glow"
                onClick={() => setActiveTab("book")}
              >
                Book a Ride
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {rideHistory.map((ride, i) => (
                <motion.div
                  key={ride.id}
                  data-ocid={`rider.history.item.${i + 1}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-card border border-border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <RideStatusBadge status={ride.status} />
                      <span className="text-xs text-muted-foreground ml-1">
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
                      <div className="text-xs text-muted-foreground">fare</div>
                    </div>
                    {ride.status === RideStatus.Completed &&
                      !ride.driverRating && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openRatingForRide(ride.id)}
                          className="text-xs"
                        >
                          <Star className="w-3 h-3 mr-1" />
                          Rate
                        </Button>
                      )}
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
                <User className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-foreground">
                  {profile.name}
                </h3>
                <p className="text-sm text-muted-foreground">Rider</p>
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
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">Zone</div>
                  <div className="text-sm font-medium">
                    {getZoneName(profile.zoneId)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Car className="w-4 h-4 text-muted-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">
                    Total Rides
                  </div>
                  <div className="text-sm font-bold">
                    {Number(profile.totalRides)}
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

      {/* Rating Dialog */}
      <Dialog open={ratingOpen} onOpenChange={setRatingOpen}>
        <DialogContent data-ocid="rider.rating.dialog">
          <DialogHeader>
            <DialogTitle>Rate Your Driver</DialogTitle>
            <DialogDescription>
              How was your experience? Your feedback helps improve service.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center gap-3 py-4">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => setRatingStars(s)}
                className="transition-transform hover:scale-110 active:scale-95"
              >
                <Star
                  className={`w-10 h-10 transition-colors ${
                    s <= ratingStars
                      ? "text-brand-amber fill-brand-amber"
                      : "text-muted-foreground"
                  }`}
                />
              </button>
            ))}
          </div>
          <p className="text-center text-sm text-muted-foreground">
            {ratingStars === 5
              ? "Excellent!"
              : ratingStars === 4
                ? "Great!"
                : ratingStars === 3
                  ? "Okay"
                  : ratingStars === 2
                    ? "Below average"
                    : "Poor"}
          </p>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              data-ocid="rider.rating.cancel_button"
              onClick={() => setRatingOpen(false)}
            >
              Skip
            </Button>
            <Button
              data-ocid="rider.rating_submit_button"
              onClick={handleSubmitRating}
              disabled={submitRating.isPending}
              className="bg-brand-amber text-black hover:bg-brand-amber-light amber-glow"
            >
              {submitRating.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              Submit Rating
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
