import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Clock, MapPin, Star, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

interface Driver {
  id: number;
  name: string;
  initial: string;
  gradient: string;
  vehicle: string;
  vehicleEmoji: string;
  rating: number;
  eta: string;
  zone: string;
  fare: number;
  phone: string;
  recommended?: boolean;
}

const MOCK_DRIVERS: Driver[] = [
  {
    id: 1,
    name: "Raju Das",
    initial: "R",
    gradient: "from-amber-400 to-orange-500",
    vehicle: "Bike",
    vehicleEmoji: "🏍️",
    rating: 4.8,
    eta: "~2 min",
    zone: "Dum Dum",
    fare: 45,
    phone: "+91 98765 43210",
    recommended: true,
  },
  {
    id: 2,
    name: "Mohan Biswas",
    initial: "M",
    gradient: "from-blue-500 to-indigo-600",
    vehicle: "Auto",
    vehicleEmoji: "🛺",
    rating: 4.9,
    eta: "~4 min",
    zone: "Sodepur",
    fare: 80,
    phone: "+91 87654 32109",
  },
  {
    id: 3,
    name: "Priya Sarkar",
    initial: "P",
    gradient: "from-pink-500 to-rose-600",
    vehicle: "Cab",
    vehicleEmoji: "🚗",
    rating: 4.7,
    eta: "~6 min",
    zone: "Barrackpore",
    fare: 120,
    phone: "+91 76543 21098",
  },
  {
    id: 4,
    name: "Suresh Mondal",
    initial: "S",
    gradient: "from-emerald-500 to-teal-600",
    vehicle: "Bike",
    vehicleEmoji: "🏍️",
    rating: 4.6,
    eta: "~3 min",
    zone: "Titagarh",
    fare: 50,
    phone: "+91 65432 10987",
  },
  {
    id: 5,
    name: "Anita Roy",
    initial: "A",
    gradient: "from-purple-500 to-violet-600",
    vehicle: "Auto",
    vehicleEmoji: "🛺",
    rating: 4.8,
    eta: "~5 min",
    zone: "Khardah",
    fare: 75,
    phone: "+91 54321 09876",
  },
];

function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.5;

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`w-3.5 h-3.5 ${
            s <= full
              ? "text-amber-400 fill-amber-400"
              : s === full + 1 && hasHalf
                ? "text-amber-400 fill-amber-400/50"
                : "text-muted-foreground"
          }`}
        />
      ))}
      <span className="text-xs font-semibold text-foreground ml-0.5">
        {rating}
      </span>
    </div>
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.3 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: "easeOut" as const },
  },
};

export default function DriverMatchingPage() {
  const navigate = useNavigate();
  const [driversFound, setDriversFound] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDriversFound(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleSelectDriver = (driver: Driver) => {
    localStorage.setItem("swiftride_selected_driver", JSON.stringify(driver));
    navigate({ to: "/tracking" });
  };

  return (
    <div className="min-h-screen bg-background pt-16">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            type="button"
            data-ocid="matching.back_button"
            onClick={() => navigate({ to: "/rider" })}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-card border border-border hover:bg-muted transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div>
            <AnimatePresence mode="wait">
              {!driversFound ? (
                <motion.h1
                  key="searching"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="text-2xl font-display font-bold text-foreground flex items-center gap-3"
                >
                  <span className="inline-block w-3 h-3 rounded-full bg-brand-amber animate-pulse" />
                  Finding your driver...
                </motion.h1>
              ) : (
                <motion.h1
                  key="found"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-2xl font-display font-bold text-foreground flex items-center gap-3"
                >
                  <span className="inline-block w-3 h-3 rounded-full bg-emerald-500" />
                  Drivers Found!
                </motion.h1>
              )}
            </AnimatePresence>
            <p className="text-sm text-muted-foreground mt-0.5">
              {driversFound
                ? "Select a driver to continue your ride"
                : "Searching nearby drivers in your zone..."}
            </p>
          </div>
        </div>

        {/* Loading shimmer or cards */}
        <AnimatePresence mode="wait">
          {!driversFound ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="bg-card border border-border rounded-2xl p-5 animate-pulse"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-14 h-14 rounded-full bg-muted" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-muted rounded w-3/4" />
                      <div className="h-3 bg-muted rounded w-1/2" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded w-full" />
                    <div className="h-3 bg-muted rounded w-2/3" />
                  </div>
                  <div className="mt-4 h-10 bg-muted rounded-xl" />
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="drivers"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {MOCK_DRIVERS.map((driver, i) => (
                <motion.div
                  key={driver.id}
                  data-ocid={`matching.driver_card.${i + 1}`}
                  variants={cardVariants}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className={`relative bg-card rounded-2xl p-5 shadow-xs hover:shadow-card-hover transition-all duration-200 group overflow-hidden ${
                    driver.recommended
                      ? "border-2 border-brand-amber ring-1 ring-brand-amber/20"
                      : "border border-border hover:border-brand-amber/30"
                  }`}
                >
                  {/* Recommended ribbon */}
                  {driver.recommended && (
                    <div
                      className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide"
                      style={{
                        background: "oklch(0.72 0.18 55)",
                        color: "oklch(0.12 0 0)",
                      }}
                    >
                      <Zap className="w-2.5 h-2.5" />
                      Best
                    </div>
                  )}

                  {/* Avatar + Name */}
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`w-12 h-12 rounded-full bg-gradient-to-br ${driver.gradient} flex items-center justify-center flex-shrink-0 shadow-md`}
                    >
                      <span className="text-white font-display font-bold text-lg">
                        {driver.initial}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display font-bold text-base text-foreground truncate leading-tight">
                        {driver.name}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {driver.vehicleEmoji} {driver.vehicle}
                      </p>
                    </div>
                  </div>

                  {/* Fare — hero data point */}
                  <div className="flex items-end justify-between mb-3">
                    <div>
                      <div className="text-xs text-muted-foreground mb-0.5">
                        Est. Fare
                      </div>
                      <div className="text-2xl font-display font-bold text-foreground leading-none">
                        ₹{driver.fare}
                      </div>
                    </div>
                    <StarRating rating={driver.rating} />
                  </div>

                  {/* ETA + Zone badges only */}
                  <div className="flex gap-2 mb-4">
                    <Badge
                      variant="secondary"
                      className="flex items-center gap-1 text-xs"
                    >
                      <Clock className="w-3 h-3" />
                      {driver.eta}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="flex items-center gap-1 text-xs"
                    >
                      <MapPin className="w-3 h-3" />
                      {driver.zone}
                    </Badge>
                  </div>

                  {/* Select Button */}
                  <Button
                    data-ocid={`matching.select_button.${i + 1}`}
                    onClick={() => handleSelectDriver(driver)}
                    className={`w-full font-bold transition-all ${
                      driver.recommended
                        ? "bg-brand-amber text-black hover:bg-brand-amber-light amber-glow"
                        : "bg-secondary text-foreground hover:bg-brand-amber hover:text-black"
                    }`}
                  >
                    Select Driver
                  </Button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
