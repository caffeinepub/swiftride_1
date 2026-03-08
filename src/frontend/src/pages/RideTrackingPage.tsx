import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircle2, MapPin, Navigation, Phone, Star, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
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

const STATUS_SEQUENCE = [
  "Driver arriving in 3 min",
  "Driver is nearby!",
  "Ride in progress",
  "You have arrived! 🎉",
];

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

// Confetti particle component
function ConfettiParticle({ index }: { index: number }) {
  const colors = [
    "bg-amber-400",
    "bg-emerald-400",
    "bg-blue-400",
    "bg-pink-400",
    "bg-purple-400",
  ];
  const color = colors[index % colors.length];
  const left = `${10 + ((index * 18) % 80)}%`;
  const delay = `${(index * 0.15) % 1}s`;
  const size = index % 3 === 0 ? "w-3 h-1.5" : "w-2 h-2";

  return (
    <motion.div
      className={`absolute ${size} ${color} rounded-sm`}
      style={{ left, top: "10%" }}
      initial={{ y: 0, opacity: 1, rotate: 0 }}
      animate={{ y: 80, opacity: 0, rotate: 360 }}
      transition={{
        duration: 1.2,
        delay: Number.parseFloat(delay),
        ease: "easeOut",
      }}
    />
  );
}

const TOTAL_STEPS = STATUS_SEQUENCE.length; // 4 steps × 4 s = 16 s total

export default function RideTrackingPage() {
  const navigate = useNavigate();
  const [statusIndex, setStatusIndex] = useState(0);
  const [rideComplete, setRideComplete] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );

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

  useEffect(() => {
    // Tick the status every 4 s
    intervalRef.current = setInterval(() => {
      setStatusIndex((prev) => {
        const next = prev + 1;
        if (next >= STATUS_SEQUENCE.length) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          if (progressIntervalRef.current)
            clearInterval(progressIntervalRef.current);
          setProgressPct(100);
          setRideComplete(true);
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 1500);
          return prev;
        }
        return next;
      });
    }, 4000);

    // Smooth progress bar: update every 100 ms over 16 s total
    const totalMs = TOTAL_STEPS * 4000;
    const tickMs = 100;
    progressIntervalRef.current = setInterval(() => {
      setProgressPct((p) => {
        const next = p + (tickMs / totalMs) * 100;
        if (next >= 100) {
          if (progressIntervalRef.current)
            clearInterval(progressIntervalRef.current);
          return 100;
        }
        return next;
      });
    }, tickMs);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (progressIntervalRef.current)
        clearInterval(progressIntervalRef.current);
    };
  }, []);

  const handleCancel = () => {
    toast.info("Ride cancelled");
    navigate({ to: "/rider" });
  };

  const handleComplete = () => {
    navigate({ to: "/confirmation" });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col pt-16">
      {/* ── Map Area ─────────────────────────────────────────── */}
      <div
        data-ocid="tracking.map_marker"
        className="relative flex-1 min-h-[55vh] overflow-hidden"
        style={{
          background:
            "linear-gradient(180deg, oklch(0.10 0.05 255) 0%, oklch(0.13 0.04 255) 50%, oklch(0.11 0.045 260) 100%)",
        }}
      >
        {/* Grid lines — night map feel */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(oklch(0.4 0.08 255 / 0.3) 1px, transparent 1px), linear-gradient(90deg, oklch(0.4 0.08 255 / 0.3) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {/* Diagonal streets */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(45deg, oklch(0.6 0.1 200 / 0.4) 1px, transparent 1px), linear-gradient(-45deg, oklch(0.6 0.1 200 / 0.4) 1px, transparent 1px)",
            backgroundSize: "96px 96px",
          }}
        />
        {/* Road highlight */}
        <div
          className="absolute"
          style={{
            top: "48%",
            left: "8%",
            right: "8%",
            height: "10px",
            borderRadius: "5px",
            background:
              "linear-gradient(90deg, oklch(0.25 0.05 255), oklch(0.35 0.07 255))",
          }}
        />

        {/* Dashed route line */}
        <div
          className="absolute"
          style={{
            top: "calc(48% - 1px)",
            left: "14%",
            right: "14%",
            height: "2px",
            backgroundImage:
              "repeating-linear-gradient(90deg, oklch(0.72 0.18 55) 0, oklch(0.72 0.18 55) 10px, transparent 10px, transparent 20px)",
          }}
        />

        {/* Pickup Marker — Green pulse */}
        <div
          className="absolute"
          style={{ left: "12%", top: "calc(48% - 22px)" }}
        >
          <div className="relative flex items-center justify-center">
            <div className="absolute w-10 h-10 rounded-full bg-emerald-500/20 animate-ping" />
            <div className="w-5 h-5 rounded-full bg-emerald-500 border-2 border-white shadow-lg shadow-emerald-500/50 relative z-10" />
          </div>
          <div
            className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold px-2 py-0.5 rounded-full"
            style={{ background: "oklch(0.48 0.18 145)", color: "white" }}
          >
            Pickup
          </div>
        </div>

        {/* Drop Marker — Red pin */}
        <div
          className="absolute"
          style={{ right: "12%", top: "calc(48% - 28px)" }}
        >
          <MapPin className="w-8 h-8 text-red-400 fill-red-400 drop-shadow-lg" />
          <div
            className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold px-2 py-0.5 rounded-full"
            style={{ background: "oklch(0.577 0.245 27.325)", color: "white" }}
          >
            Drop
          </div>
        </div>

        {/* Animated Car */}
        <div
          className="absolute"
          style={{ top: "calc(48% - 18px)", left: "10%", right: "10%" }}
        >
          <div className="animate-car-drive inline-block">
            {/* Simple SVG car silhouette */}
            <svg
              width="56"
              height="28"
              viewBox="0 0 56 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Animated ride car"
            >
              {/* Body */}
              <rect
                x="4"
                y="12"
                width="48"
                height="14"
                rx="4"
                fill="oklch(0.72 0.18 55)"
              />
              {/* Cabin top */}
              <path
                d="M14 12 L18 4 L38 4 L42 12 Z"
                fill="oklch(0.85 0.14 75)"
              />
              {/* Windshield */}
              <path
                d="M19 11 L22 5 L34 5 L37 11 Z"
                fill="oklch(0.7 0.1 230 / 0.6)"
              />
              {/* Headlight */}
              <rect
                x="48"
                y="14"
                width="4"
                height="4"
                rx="1"
                fill="white"
                opacity="0.9"
              />
              {/* Tail light */}
              <rect
                x="4"
                y="14"
                width="3"
                height="4"
                rx="1"
                fill="oklch(0.577 0.245 27.325)"
                opacity="0.9"
              />
              {/* Front wheel */}
              <circle cx="42" cy="26" r="5" fill="oklch(0.2 0.04 255)" />
              <circle cx="42" cy="26" r="2.5" fill="oklch(0.5 0.05 255)" />
              {/* Rear wheel */}
              <circle cx="14" cy="26" r="5" fill="oklch(0.2 0.04 255)" />
              <circle cx="14" cy="26" r="2.5" fill="oklch(0.5 0.05 255)" />
            </svg>
          </div>
        </div>

        {/* Status ticker + progress */}
        <div
          data-ocid="tracking.status_card"
          className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
          style={{ minWidth: "220px" }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={statusIndex}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.4 }}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold shadow-lg w-full justify-center"
              style={{
                background: rideComplete
                  ? "oklch(0.48 0.18 145)"
                  : "oklch(0.13 0.04 255 / 0.95)",
                color: "white",
                border: `1px solid ${rideComplete ? "oklch(0.6 0.2 145 / 0.4)" : "oklch(0.72 0.18 55 / 0.3)"}`,
                backdropFilter: "blur(8px)",
              }}
            >
              <span
                className={`w-2 h-2 rounded-full flex-shrink-0 ${rideComplete ? "bg-white" : "bg-brand-amber animate-pulse"}`}
              />
              {STATUS_SEQUENCE[statusIndex]}
            </motion.div>
          </AnimatePresence>
          {/* Progress bar */}
          <div
            className="w-full rounded-full overflow-hidden"
            style={{
              height: "3px",
              background: "oklch(0.3 0.05 255 / 0.6)",
            }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{
                width: `${progressPct}%`,
                background: rideComplete
                  ? "oklch(0.65 0.2 145)"
                  : "oklch(0.72 0.18 55)",
                boxShadow: rideComplete
                  ? "0 0 8px oklch(0.65 0.2 145 / 0.8)"
                  : "0 0 8px oklch(0.72 0.18 55 / 0.8)",
              }}
              transition={{ duration: 0.1, ease: "linear" }}
            />
          </div>
        </div>

        {/* Cancel Ride */}
        <button
          type="button"
          data-ocid="tracking.cancel_button"
          onClick={handleCancel}
          className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors border border-white/10"
        >
          <X className="w-3.5 h-3.5" />
          Cancel
        </button>

        {/* Confetti overlay */}
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {Array.from({ length: 12 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: confetti particles are ephemeral and order-stable
              <ConfettiParticle key={`confetti-${i}`} index={i} />
            ))}
          </div>
        )}
      </div>

      {/* ── Bottom Panel ─────────────────────────────────────── */}
      <div className="bg-card border-t border-border px-4 sm:px-6 py-5 shadow-brand">
        <div className="max-w-2xl mx-auto">
          {/* Driver Mini Card */}
          <div className="flex items-center gap-4 mb-4 pb-4 border-b border-border">
            <div
              className={`w-12 h-12 rounded-full bg-gradient-to-br ${driver.gradient} flex items-center justify-center flex-shrink-0`}
            >
              <span className="text-white font-display font-bold text-lg">
                {driver.initial}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-base text-foreground">
                  {driver.name}
                </h3>
                <span className="text-sm">{driver.vehicleEmoji}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                <span className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  {driver.rating}
                </span>
                <span>{driver.vehicle}</span>
              </div>
            </div>
            <a
              href={`tel:${driver.phone.replace(/\s/g, "")}`}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-amber/10 hover:bg-brand-amber/20 border border-brand-amber/20 transition-colors flex-shrink-0"
            >
              <Phone className="w-3.5 h-3.5 text-brand-amber" />
              <span className="text-xs font-semibold text-brand-amber whitespace-nowrap">
                Call
              </span>
            </a>
          </div>

          {/* Route summary */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex flex-col items-center">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <div className="w-0.5 h-6 bg-border my-1" />
              <MapPin className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <Navigation className="w-3 h-3 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground truncate">
                  {rideDetails.pickup}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3 h-3 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground truncate">
                  {rideDetails.drop}
                </span>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-xl font-display font-bold text-foreground">
                ₹{driver.fare}
              </div>
              <div className="text-xs text-muted-foreground">est. fare</div>
            </div>
          </div>

          {/* Complete Ride */}
          <Button
            data-ocid="tracking.complete_button"
            onClick={handleComplete}
            disabled={!rideComplete}
            className={`w-full font-bold text-base py-6 transition-all ${
              rideComplete
                ? "bg-brand-amber text-black hover:bg-brand-amber-light amber-glow"
                : "bg-muted text-muted-foreground cursor-not-allowed"
            }`}
          >
            {rideComplete ? (
              <>
                <CheckCircle2 className="w-5 h-5 mr-2" />
                Complete Ride
              </>
            ) : (
              "Waiting to arrive..."
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
