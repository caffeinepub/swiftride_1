import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bike,
  Car,
  CheckCircle,
  ChevronRight,
  Clock,
  MapPin,
  Shield,
  Smartphone,
  Star,
  TrendingDown,
  Users,
  Zap,
} from "lucide-react";
import { type Variants, motion } from "motion/react";
import { useAuth } from "../hooks/useAuth";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

const FEATURES = [
  {
    icon: MapPin,
    title: "Local Drivers Only",
    desc: "Every driver operates exclusively within their registered zone — faster pickups, zero repositioning costs.",
    color: "text-chart-1",
    bg: "bg-chart-1/10",
  },
  {
    icon: TrendingDown,
    title: "Cost Efficient Fares",
    desc: "Zone-based pricing means you only pay for what you use. No surge pricing from far-away drivers.",
    color: "text-chart-2",
    bg: "bg-chart-2/10",
  },
  {
    icon: Shield,
    title: "Safe & Verified",
    desc: "All drivers are admin-approved before they can accept rides. Your safety is our priority.",
    color: "text-chart-3",
    bg: "bg-chart-3/10",
  },
  {
    icon: Clock,
    title: "Available 24/7",
    desc: "Round-the-clock availability in every zone. Local drivers who know your streets.",
    color: "text-chart-5",
    bg: "bg-chart-5/10",
  },
];

const RIDER_STEPS = [
  {
    step: "01",
    title: "Sign Up & Choose Zone",
    desc: "Create your rider account and select your local zone for personalized service.",
  },
  {
    step: "02",
    title: "Book Your Ride",
    desc: "Enter pickup and drop details, pick vehicle type, and get an instant fare estimate.",
  },
  {
    step: "03",
    title: "Reach Your Destination",
    desc: "A verified local driver picks you up. Rate your experience after the ride.",
  },
];

const DRIVER_STEPS = [
  {
    step: "01",
    title: "Register as Driver",
    desc: "Submit your vehicle details and license. Our admin team reviews and approves your profile.",
  },
  {
    step: "02",
    title: "Go Online in Your Zone",
    desc: "Toggle availability and start receiving ride requests from riders in your area.",
  },
  {
    step: "03",
    title: "Earn Every Trip",
    desc: "Accept rides, complete them, and track your earnings — all in your driver dashboard.",
  },
];

const STATS = [
  { value: "24+", label: "Cities Covered", icon: MapPin },
  { value: "50K+", label: "Rides Completed", icon: Car },
  { value: "3K+", label: "Drivers Registered", icon: Users },
  { value: "4.8★", label: "Average Rating", icon: Star },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <main className="overflow-hidden">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center text-white overflow-hidden">
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              "url('/assets/generated/swiftride-hero-bg.dim_1920x1080.jpg')",
          }}
        />
        {/* Dark Overlay */}
        <div className="absolute inset-0 hero-gradient" />

        {/* Decorative Grid */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "linear-gradient(oklch(0.72 0.18 55) 1px, transparent 1px), linear-gradient(90deg, oklch(0.72 0.18 55) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        <div className="container relative z-10 px-4 sm:px-6 text-center pt-24 pb-20">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Eyebrow */}
            <motion.div variants={itemVariants} className="mb-6">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium bg-white/10 border border-white/20 text-white/90">
                <Zap className="w-3.5 h-3.5 text-brand-amber fill-brand-amber" />
                Hyperlocal Ride-Hailing Platform
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={itemVariants}
              className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-display font-bold leading-none tracking-tighter mb-4"
            >
              SWIFT
              <span className="text-gradient">RIDE</span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-xl sm:text-2xl font-medium text-white/70 mb-8 tracking-wide"
            >
              Your City. Your Ride. Your Driver.
            </motion.p>

            <motion.p
              variants={itemVariants}
              className="text-base sm:text-lg text-white/60 max-w-xl mx-auto mb-10 leading-relaxed"
            >
              SwiftRide connects you with verified local drivers from your own
              neighborhood — shorter waits, lower fares, better service.
            </motion.p>

            {/* Demo Banner */}
            <motion.div variants={itemVariants} className="mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs bg-brand-amber/20 border border-brand-amber/30 text-brand-amber">
                <span>🎓</span> BCA Final Year Project Demo
              </div>
            </motion.div>

            {/* CTAs */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link to={isAuthenticated ? "/rider" : "/auth"}>
                <Button
                  size="lg"
                  data-ocid="landing.book_ride_button"
                  className="bg-brand-amber text-black hover:bg-brand-amber-light font-bold text-base px-8 py-6 amber-glow w-full sm:w-auto"
                >
                  Book a Ride
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to={isAuthenticated ? "/driver" : "/auth"}>
                <Button
                  size="lg"
                  data-ocid="landing.drive_with_us_button"
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10 hover:border-white/50 font-semibold text-base px-8 py-6 w-full sm:w-auto bg-transparent"
                >
                  Drive with Us
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </motion.div>

            {/* Social Proof */}
            <motion.div
              variants={itemVariants}
              className="mt-12 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-sm text-white/50"
            >
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-brand-amber" />
                Admin-verified drivers
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-brand-amber" />
                Zone-based pricing
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-brand-amber" />
                Real-time tracking
              </span>
            </motion.div>
          </motion.div>
        </div>

        {/* Animated Car SVG — decorative, glides across hero */}
        <div className="absolute bottom-20 left-0 right-0 h-20 overflow-hidden pointer-events-none">
          <div className="animate-car-drive inline-block opacity-25">
            <svg
              width="200"
              height="80"
              viewBox="0 0 200 80"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Decorative animated car"
            >
              {/* Car body */}
              <rect
                x="16"
                y="38"
                width="168"
                height="32"
                rx="10"
                fill="oklch(0.72 0.18 55)"
              />
              {/* Cabin */}
              <path
                d="M52 38 L68 12 L136 12 L152 38 Z"
                fill="oklch(0.85 0.14 75)"
              />
              {/* Windshield front */}
              <path
                d="M128 36 L138 14 L148 36 Z"
                fill="oklch(0.65 0.1 230 / 0.5)"
              />
              {/* Windshield back */}
              <path
                d="M56 36 L64 14 L74 36 Z"
                fill="oklch(0.65 0.1 230 / 0.5)"
              />
              {/* Headlight */}
              <rect
                x="176"
                y="44"
                width="6"
                height="10"
                rx="3"
                fill="white"
                opacity="0.9"
              />
              {/* Tail light */}
              <rect
                x="18"
                y="44"
                width="6"
                height="10"
                rx="3"
                fill="oklch(0.577 0.245 27.325)"
                opacity="0.9"
              />
              {/* Front wheel */}
              <circle cx="148" cy="72" r="14" fill="oklch(0.2 0.04 255)" />
              <circle cx="148" cy="72" r="7" fill="oklch(0.45 0.06 255)" />
              <circle cx="148" cy="72" r="3" fill="oklch(0.6 0.05 255)" />
              {/* Rear wheel */}
              <circle cx="52" cy="72" r="14" fill="oklch(0.2 0.04 255)" />
              <circle cx="52" cy="72" r="7" fill="oklch(0.45 0.06 255)" />
              <circle cx="52" cy="72" r="3" fill="oklch(0.6 0.05 255)" />
              {/* Speed lines */}
              <line
                x1="0"
                y1="50"
                x2="14"
                y2="50"
                stroke="oklch(0.72 0.18 55 / 0.4)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="0"
                y1="56"
                x2="10"
                y2="56"
                stroke="oklch(0.72 0.18 55 / 0.25)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* ── Stats Bar ─────────────────────────────────────────── */}
      <section className="relative bg-brand-dark py-14">
        <div className="container px-4 sm:px-6">
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            {STATS.map((stat) => (
              <motion.div
                key={stat.label}
                variants={itemVariants}
                className="text-center group"
              >
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-brand-amber/10 mb-3 group-hover:bg-brand-amber/20 transition-colors">
                  <stat.icon className="w-5 h-5 text-brand-amber" />
                </div>
                <div className="text-3xl md:text-4xl font-display font-bold text-white mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-white/50">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────── */}
      <section className="py-20 md:py-28 bg-background">
        <div className="container px-4 sm:px-6">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-xs font-bold tracking-widest text-brand-amber uppercase mb-3 block">
              Why SwiftRide
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
              Designed for <span className="text-gradient">efficiency</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              SwiftRide's local-first model keeps costs down and service quality
              up — for both riders and drivers.
            </p>
          </motion.div>

          <motion.div
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
          >
            {FEATURES.map((feat) => (
              <motion.div
                key={feat.title}
                variants={itemVariants}
                className="card-hover p-6 rounded-xl border border-border bg-card group"
              >
                <div
                  className={`inline-flex items-center justify-center w-11 h-11 rounded-xl ${feat.bg} mb-4`}
                >
                  <feat.icon className={`w-5 h-5 ${feat.color}`} />
                </div>
                <h3 className="font-display font-bold text-lg text-foreground mb-2">
                  {feat.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feat.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Meet Our Drivers ──────────────────────────────────── */}
      <section className="py-20 md:py-28 bg-secondary/20">
        <div className="container px-4 sm:px-6">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-xs font-bold tracking-widest text-brand-amber uppercase mb-3 block">
              Our Drivers
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
              Local Drivers, <span className="text-gradient">Real People</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Every driver is verified, rated, and from your neighborhood
            </p>
          </motion.div>

          <motion.div
            className="grid sm:grid-cols-3 gap-6 max-w-3xl mx-auto"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
          >
            {[
              {
                name: "Raju Das",
                initial: "R",
                gradient: "from-amber-400 to-orange-500",
                vehicle: "🏍️ Bike",
                rating: 4.8,
                zone: "Dum Dum",
                rides: "320+",
              },
              {
                name: "Mohan Biswas",
                initial: "M",
                gradient: "from-blue-500 to-indigo-600",
                vehicle: "🛺 Auto",
                rating: 4.9,
                zone: "Barrackpore",
                rides: "510+",
              },
              {
                name: "Priya Sarkar",
                initial: "P",
                gradient: "from-pink-500 to-rose-600",
                vehicle: "🚗 Cab",
                rating: 4.7,
                zone: "Sodepur",
                rides: "275+",
              },
            ].map((d) => (
              <motion.div
                key={d.name}
                variants={itemVariants}
                className="card-hover bg-card border border-border rounded-2xl p-6 text-center group"
              >
                <div
                  className={`w-16 h-16 rounded-full bg-gradient-to-br ${d.gradient} flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-105 transition-transform duration-300`}
                >
                  <span className="text-white font-display font-bold text-2xl">
                    {d.initial}
                  </span>
                </div>
                <h3 className="font-display font-bold text-base text-foreground mb-1">
                  {d.name}
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  {d.vehicle}
                </p>
                <div className="flex items-center justify-center gap-1 mb-2">
                  <Star className="w-4 h-4 text-brand-amber fill-brand-amber" />
                  <span className="font-bold text-foreground">{d.rating}</span>
                  <span className="text-xs text-muted-foreground">/ 5</span>
                </div>
                <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {d.zone}
                  </span>
                  <span className="flex items-center gap-1">
                    <Car className="w-3 h-3" />
                    {d.rides} rides
                  </span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────────── */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container px-4 sm:px-6">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-xs font-bold tracking-widest text-brand-amber uppercase mb-3 block">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-foreground">
              Simple. Fast. Local.
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
            {/* Rider Steps */}
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl bg-brand-amber/10 flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-brand-amber" />
                </div>
                <h3 className="font-display font-bold text-xl text-foreground">
                  For Riders
                </h3>
              </div>
              <div className="space-y-6">
                {RIDER_STEPS.map((step, i) => (
                  <motion.div
                    key={step.step}
                    className="flex gap-4"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1, duration: 0.4 }}
                  >
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-brand-navy text-white font-display font-bold text-sm flex items-center justify-center">
                      {step.step}
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">
                        {step.title}
                      </h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Driver Steps */}
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl bg-brand-navy/10 flex items-center justify-center">
                  <Bike className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-display font-bold text-xl text-foreground">
                  For Drivers
                </h3>
              </div>
              <div className="space-y-6">
                {DRIVER_STEPS.map((step, i) => (
                  <motion.div
                    key={step.step}
                    className="flex gap-4"
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1, duration: 0.4 }}
                  >
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-brand-amber/10 border border-brand-amber/20 text-foreground font-display font-bold text-sm flex items-center justify-center">
                      {step.step}
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">
                        {step.title}
                      </h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────────────── */}
      <section className="py-20 bg-brand-dark relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 50%, oklch(0.72 0.18 55) 0%, transparent 50%), radial-gradient(circle at 80% 50%, oklch(0.55 0.15 255) 0%, transparent 50%)",
          }}
        />
        <div className="container relative z-10 px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-white mb-4">
              Ready to ride smarter?
            </h2>
            <p className="text-white/60 text-lg mb-8 max-w-md mx-auto">
              Join thousands of riders and drivers building smarter, leaner
              local transport.
            </p>
            <Link to="/auth">
              <Button
                size="lg"
                data-ocid="landing.book_ride_button"
                className="bg-brand-amber text-black hover:bg-brand-amber-light font-bold px-8 amber-glow"
              >
                Get Started Free
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────── */}
      <footer className="bg-brand-dark border-t border-white/10 py-10">
        <div className="container px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-brand-amber flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-white fill-white" />
              </div>
              <span className="font-display font-bold text-lg text-white">
                SWIFT<span className="text-brand-amber">RIDE</span>
              </span>
            </div>
            <div className="flex items-center gap-6 text-sm text-white/40">
              <Link to="/" className="hover:text-white/70 transition-colors">
                Home
              </Link>
              <Link
                to="/auth"
                className="hover:text-white/70 transition-colors"
              >
                Sign Up
              </Link>
            </div>
            <p className="text-white/30 text-sm">
              © {new Date().getFullYear()}. Built with{" "}
              <span className="text-brand-amber">♥</span> using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-amber/70 hover:text-brand-amber transition-colors"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
