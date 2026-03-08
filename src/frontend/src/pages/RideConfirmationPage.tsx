import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { Calendar, Car, Clock, History, MapPin, Star } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

interface SelectedDriver {
  id: number;
  name: string;
  initial: string;
  gradient: string;
  vehicle: string;
  vehicleEmoji: string;
  rating: number;
  fare: number;
  phone: string;
}

interface RideDetails {
  pickup: string;
  drop: string;
  vehicle: string;
}

const DEFAULT_DRIVER: SelectedDriver = {
  id: 0,
  name: "Raju Das",
  initial: "R",
  gradient: "from-amber-400 to-orange-500",
  vehicle: "Bike",
  vehicleEmoji: "🏍️",
  rating: 4.8,
  fare: 85,
  phone: "+91 98765 43210",
};

const DEFAULT_RIDE: RideDetails = {
  pickup: "Dum Dum Station",
  drop: "Barrackpore Bus Stand",
  vehicle: "🏍️ Bike",
};

const RATING_LABELS = [
  "",
  "Poor",
  "Below Average",
  "Okay",
  "Great!",
  "Excellent!",
];

export default function RideConfirmationPage() {
  const navigate = useNavigate();
  const [hoveredStar, setHoveredStar] = useState(0);
  const [selectedStar, setSelectedStar] = useState(0);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  const driver: SelectedDriver = (() => {
    try {
      const raw = localStorage.getItem("swiftride_selected_driver");
      return raw ? (JSON.parse(raw) as SelectedDriver) : DEFAULT_DRIVER;
    } catch {
      return DEFAULT_DRIVER;
    }
  })();

  const rideDetails: RideDetails = (() => {
    try {
      const raw = localStorage.getItem("swiftride_ride_details");
      if (raw) {
        const d = JSON.parse(raw) as Partial<RideDetails>;
        return {
          pickup: d.pickup ?? DEFAULT_RIDE.pickup,
          drop: d.drop ?? DEFAULT_RIDE.drop,
          vehicle: d.vehicle ?? DEFAULT_RIDE.vehicle,
        };
      }
      return DEFAULT_RIDE;
    } catch {
      return DEFAULT_RIDE;
    }
  })();

  const now = new Date();
  const dateTimeStr = now.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleSubmitRating = () => {
    if (selectedStar === 0) {
      toast.error("Please select a star rating first");
      return;
    }
    setRatingSubmitted(true);
    toast.success("Thanks for rating! Your feedback helps improve service.");
  };

  const activeStar = hoveredStar || selectedStar;

  return (
    <div className="min-h-screen bg-background pt-16">
      <div className="max-w-lg mx-auto px-4 py-10">
        {/* ── Success Header ───────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="text-center mb-8"
        >
          {/* Stamp-style success badge */}
          <div className="flex items-center justify-center mb-8">
            <div className="relative">
              {/* Outer radial glow */}
              <div
                className="absolute inset-0 rounded-full blur-xl"
                style={{
                  background:
                    "radial-gradient(circle, oklch(0.72 0.18 55 / 0.25) 0%, transparent 70%)",
                  transform: "scale(1.8)",
                }}
              />
              {/* Stamp ring */}
              <motion.div
                initial={{ scale: 0.5, opacity: 0, rotate: -15 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{
                  duration: 0.6,
                  ease: [0.34, 1.56, 0.64, 1],
                }}
                className="relative w-28 h-28 rounded-full flex items-center justify-center"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.15 0.05 255), oklch(0.11 0.04 255))",
                  border: "3px solid oklch(0.72 0.18 55)",
                  boxShadow:
                    "0 0 0 6px oklch(0.72 0.18 55 / 0.12), 0 8px 32px oklch(0.72 0.18 55 / 0.3)",
                }}
              >
                {/* Dashed inner ring */}
                <div
                  className="absolute inset-2 rounded-full"
                  style={{
                    border: "1.5px dashed oklch(0.72 0.18 55 / 0.4)",
                  }}
                />
                {/* Checkmark */}
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 48 48"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label="Ride complete checkmark"
                  className="relative z-10"
                >
                  <path
                    d="M10 24 L20 34 L38 14"
                    stroke="oklch(0.72 0.18 55)"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="200"
                    className="animate-draw-check"
                  />
                </svg>
              </motion.div>
            </div>
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            className="text-3xl font-display font-bold text-foreground mb-2"
          >
            Ride Complete!
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.4 }}
            className="text-muted-foreground"
          >
            Thank you for riding with SwiftRide 🙏
          </motion.p>
        </motion.div>

        {/* ── Summary Card ─────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="bg-card border border-border rounded-2xl p-6 mb-6 shadow-brand"
        >
          {/* Driver info */}
          <div className="flex items-center gap-4 mb-5 pb-5 border-b border-border">
            <div
              className={`w-14 h-14 rounded-full bg-gradient-to-br ${driver.gradient} flex items-center justify-center flex-shrink-0 shadow-lg`}
            >
              <span className="text-white font-display font-bold text-xl">
                {driver.initial}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-display font-bold text-base text-foreground">
                {driver.name}
              </h3>
              <p className="text-sm text-muted-foreground">
                {driver.vehicleEmoji} {driver.vehicle}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span className="text-xs font-semibold text-foreground">
                  {driver.rating}
                </span>
                <span className="text-xs text-muted-foreground">
                  driver rating
                </span>
              </div>
            </div>
            {/* Fare */}
            <div className="text-right flex-shrink-0">
              <div className="text-2xl font-display font-bold text-foreground">
                ₹{driver.fare}
              </div>
              <div className="text-xs text-muted-foreground">total fare</div>
            </div>
          </div>

          {/* Trip details */}
          <div className="space-y-3">
            {/* Route */}
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center mt-1">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <div className="w-0.5 h-5 bg-border my-1" />
                <MapPin className="w-3.5 h-3.5 text-red-500 fill-red-500" />
              </div>
              <div className="flex-1 space-y-2">
                <div>
                  <div className="text-xs text-muted-foreground">Pickup</div>
                  <div className="text-sm font-medium text-foreground">
                    {rideDetails.pickup}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Drop</div>
                  <div className="text-sm font-medium text-foreground">
                    {rideDetails.drop}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-1">
              {/* Vehicle */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Car className="w-4 h-4" />
                <span>{driver.vehicle}</span>
              </div>
              {/* Duration */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>~18 minutes</span>
              </div>
              {/* Date */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="w-4 h-4" />
                <span className="truncate">{dateTimeStr}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Rate Driver ──────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.5 }}
          className="bg-card border border-border rounded-2xl p-6 mb-6"
        >
          <h2 className="font-display font-bold text-lg text-foreground mb-1 text-center">
            Rate your driver
          </h2>
          <p className="text-sm text-muted-foreground text-center mb-5">
            How was your experience with {driver.name}?
          </p>

          <div className="flex justify-center gap-2 mb-3">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                type="button"
                key={s}
                data-ocid={`confirmation.rating_star.${s}`}
                onClick={() => !ratingSubmitted && setSelectedStar(s)}
                onMouseEnter={() => !ratingSubmitted && setHoveredStar(s)}
                onMouseLeave={() => !ratingSubmitted && setHoveredStar(0)}
                className={`transition-all duration-150 ${ratingSubmitted ? "cursor-not-allowed" : "cursor-pointer hover:scale-125 active:scale-95"}`}
              >
                <Star
                  className={`w-10 h-10 transition-colors ${
                    s <= activeStar
                      ? "text-amber-400 fill-amber-400"
                      : "text-muted-foreground"
                  }`}
                />
              </button>
            ))}
          </div>

          {activeStar > 0 && (
            <motion.p
              key={activeStar}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center text-sm font-semibold text-brand-amber mb-4"
            >
              {RATING_LABELS[activeStar]}
            </motion.p>
          )}

          {!activeStar && !ratingSubmitted && (
            <p className="text-center text-sm text-muted-foreground/60 mb-4">
              Tap a star to rate
            </p>
          )}

          <Button
            data-ocid="confirmation.submit_rating_button"
            onClick={handleSubmitRating}
            disabled={ratingSubmitted}
            className={`w-full font-bold ${
              ratingSubmitted
                ? "bg-emerald-500/20 text-emerald-700 border border-emerald-500/30 cursor-not-allowed"
                : "bg-brand-amber text-black hover:bg-brand-amber-light amber-glow"
            }`}
          >
            {ratingSubmitted ? "✓ Rating Submitted" : "Submit Rating"}
          </Button>
        </motion.div>

        {/* ── CTA Buttons ──────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="flex flex-col items-center gap-3"
        >
          <Button
            data-ocid="confirmation.book_another_button"
            onClick={() => navigate({ to: "/rider" })}
            className="w-full bg-brand-amber text-black hover:bg-brand-amber-light font-bold text-base py-6 amber-glow"
          >
            <Car className="w-5 h-5 mr-2" />
            Book Another Ride
          </Button>
          <button
            type="button"
            data-ocid="confirmation.history_button"
            onClick={() => navigate({ to: "/rider" })}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors py-1"
          >
            <History className="w-3.5 h-3.5" />
            View Ride History
          </button>
        </motion.div>
      </div>
    </div>
  );
}
