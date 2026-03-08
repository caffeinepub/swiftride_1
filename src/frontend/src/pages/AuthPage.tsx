import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Car,
  ChevronLeft,
  CreditCard,
  Loader2,
  MapPin,
  Phone,
  User,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { VehicleType } from "../backend.d";
import { useAuth } from "../hooks/useAuth";
import {
  useGetZones,
  useRegisterDriver,
  useRegisterRider,
} from "../hooks/useQueries";

type Role = "rider" | "driver";

export default function AuthPage() {
  const navigate = useNavigate();
  const { isAuthenticated, login, isLoggingIn } = useAuth();
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  // Rider form
  const [riderName, setRiderName] = useState("");
  const [riderPhone, setRiderPhone] = useState("");
  const [riderZone, setRiderZone] = useState("");

  // Driver form
  const [driverName, setDriverName] = useState("");
  const [driverPhone, setDriverPhone] = useState("");
  const [driverVehicle, setDriverVehicle] = useState<VehicleType | "">("");
  const [driverPlate, setDriverPlate] = useState("");
  const [driverZone, setDriverZone] = useState("");

  const { data: zones = [], isLoading: zonesLoading } = useGetZones();
  const registerRider = useRegisterRider();
  const registerDriver = useRegisterDriver();

  const handleRiderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!riderName || !riderPhone || !riderZone) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await registerRider.mutateAsync({
        name: riderName,
        phone: riderPhone,
        zoneId: riderZone,
      });
      toast.success("Welcome to SwiftRide! Your rider account is ready.");
      navigate({ to: "/rider" });
    } catch (err) {
      toast.error("Registration failed. Please try again.");
      console.error(err);
    }
  };

  const handleDriverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !driverName ||
      !driverPhone ||
      !driverVehicle ||
      !driverPlate ||
      !driverZone
    ) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await registerDriver.mutateAsync({
        name: driverName,
        phone: driverPhone,
        vehicleType: driverVehicle as VehicleType,
        licensePlate: driverPlate,
        zoneId: driverZone,
      });
      toast.success("Driver application submitted! Awaiting admin approval.");
      navigate({ to: "/driver" });
    } catch (err) {
      toast.error("Registration failed. Please try again.");
      console.error(err);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-brand-dark flex items-center justify-center px-4 pt-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-brand-amber/10 border border-brand-amber/20 flex items-center justify-center mx-auto mb-6">
            <Zap className="w-8 h-8 text-brand-amber" />
          </div>
          <h1 className="text-2xl font-display font-bold text-white mb-2">
            Sign in to continue
          </h1>
          <p className="text-white/50 mb-8 text-sm">
            Connect your Internet Identity to create your SwiftRide account.
          </p>
          <Button
            onClick={login}
            disabled={isLoggingIn}
            className="w-full bg-brand-amber text-black hover:bg-brand-amber-light font-bold py-6 amber-glow"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Connecting...
              </>
            ) : (
              "Connect & Get Started"
            )}
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20 pt-20 pb-12 px-4">
      <div className="max-w-lg mx-auto">
        {/* Back link */}
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to home
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-amber mb-4 amber-glow">
            <Zap className="w-6 h-6 text-white fill-white" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">
            Join <span className="text-gradient">SwiftRide</span>
          </h1>
          <p className="text-muted-foreground">
            Choose your role to get started
          </p>
        </motion.div>

        {/* Role Selector */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 gap-4 mb-8"
        >
          <button
            type="button"
            data-ocid="auth.rider_tab"
            onClick={() => setSelectedRole("rider")}
            className={`p-5 rounded-xl border-2 transition-all text-left group ${
              selectedRole === "rider"
                ? "border-brand-amber bg-brand-amber/5"
                : "border-border hover:border-brand-amber/50 bg-card"
            }`}
          >
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 transition-colors ${
                selectedRole === "rider"
                  ? "bg-brand-amber"
                  : "bg-muted group-hover:bg-brand-amber/10"
              }`}
            >
              <User
                className={`w-5 h-5 ${selectedRole === "rider" ? "text-white" : "text-muted-foreground"}`}
              />
            </div>
            <div
              className={`font-display font-bold text-base ${selectedRole === "rider" ? "text-brand-amber" : "text-foreground"}`}
            >
              I'm a Rider
            </div>
            <div className="text-xs text-muted-foreground mt-1">Book rides</div>
          </button>

          <button
            type="button"
            data-ocid="auth.driver_tab"
            onClick={() => setSelectedRole("driver")}
            className={`p-5 rounded-xl border-2 transition-all text-left group ${
              selectedRole === "driver"
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 bg-card"
            }`}
          >
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 transition-colors ${
                selectedRole === "driver"
                  ? "bg-primary"
                  : "bg-muted group-hover:bg-primary/10"
              }`}
            >
              <Car
                className={`w-5 h-5 ${selectedRole === "driver" ? "text-white" : "text-muted-foreground"}`}
              />
            </div>
            <div
              className={`font-display font-bold text-base ${selectedRole === "driver" ? "text-primary" : "text-foreground"}`}
            >
              I'm a Driver
            </div>
            <div className="text-xs text-muted-foreground mt-1">Earn money</div>
          </button>
        </motion.div>

        {/* Rider Form */}
        {selectedRole === "rider" && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-2xl border border-border p-6 shadow-brand"
          >
            <h2 className="font-display font-bold text-xl mb-5">
              Rider Registration
            </h2>
            <form onSubmit={handleRiderSubmit} className="space-y-4">
              <div>
                <Label
                  htmlFor="riderName"
                  className="text-sm font-medium mb-1.5 block"
                >
                  Full Name
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="riderName"
                    data-ocid="auth.rider_name_input"
                    placeholder="Enter your full name"
                    value={riderName}
                    onChange={(e) => setRiderName(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              <div>
                <Label
                  htmlFor="riderPhone"
                  className="text-sm font-medium mb-1.5 block"
                >
                  Phone Number
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="riderPhone"
                    data-ocid="auth.rider_phone_input"
                    placeholder="+91 98765 43210"
                    value={riderPhone}
                    onChange={(e) => setRiderPhone(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium mb-1.5 block">
                  Your Zone
                </Label>
                <Select value={riderZone} onValueChange={setRiderZone}>
                  <SelectTrigger data-ocid="auth.rider_zone_select">
                    <MapPin className="w-4 h-4 text-muted-foreground mr-2" />
                    <SelectValue
                      placeholder={
                        zonesLoading ? "Loading zones..." : "Select your zone"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {zones.length === 0 && !zonesLoading && (
                      <SelectItem value="__none__" disabled>
                        No zones available
                      </SelectItem>
                    )}
                    {zones.map((zone) => (
                      <SelectItem key={zone.id} value={zone.id}>
                        {zone.name} — {zone.city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="submit"
                data-ocid="auth.submit_button"
                disabled={registerRider.isPending}
                className="w-full bg-brand-amber text-black hover:bg-brand-amber-light font-bold mt-2 amber-glow"
              >
                {registerRider.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating
                    Account...
                  </>
                ) : (
                  "Create Rider Account"
                )}
              </Button>
            </form>
          </motion.div>
        )}

        {/* Driver Form */}
        {selectedRole === "driver" && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-2xl border border-border p-6 shadow-brand"
          >
            <h2 className="font-display font-bold text-xl mb-5">
              Driver Registration
            </h2>
            <form onSubmit={handleDriverSubmit} className="space-y-4">
              <div>
                <Label
                  htmlFor="driverName"
                  className="text-sm font-medium mb-1.5 block"
                >
                  Full Name
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="driverName"
                    data-ocid="auth.driver_name_input"
                    placeholder="Enter your full name"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              <div>
                <Label
                  htmlFor="driverPhone"
                  className="text-sm font-medium mb-1.5 block"
                >
                  Phone Number
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="driverPhone"
                    data-ocid="auth.driver_phone_input"
                    placeholder="+91 98765 43210"
                    value={driverPhone}
                    onChange={(e) => setDriverPhone(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium mb-1.5 block">
                  Vehicle Type
                </Label>
                <Select
                  value={driverVehicle}
                  onValueChange={(v) => setDriverVehicle(v as VehicleType)}
                >
                  <SelectTrigger data-ocid="auth.driver_vehicle_select">
                    <Car className="w-4 h-4 text-muted-foreground mr-2" />
                    <SelectValue placeholder="Select vehicle type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={VehicleType.Bike}>🏍️ Bike</SelectItem>
                    <SelectItem value={VehicleType.Auto}>🛺 Auto</SelectItem>
                    <SelectItem value={VehicleType.Cab}>🚗 Cab</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label
                  htmlFor="driverPlate"
                  className="text-sm font-medium mb-1.5 block"
                >
                  License Plate
                </Label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="driverPlate"
                    data-ocid="auth.driver_plate_input"
                    placeholder="MH 01 AB 1234"
                    value={driverPlate}
                    onChange={(e) =>
                      setDriverPlate(e.target.value.toUpperCase())
                    }
                    className="pl-10 font-mono tracking-widest"
                    required
                  />
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium mb-1.5 block">
                  Operating Zone
                </Label>
                <Select value={driverZone} onValueChange={setDriverZone}>
                  <SelectTrigger data-ocid="auth.driver_zone_select">
                    <MapPin className="w-4 h-4 text-muted-foreground mr-2" />
                    <SelectValue
                      placeholder={
                        zonesLoading ? "Loading zones..." : "Select your zone"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {zones.length === 0 && !zonesLoading && (
                      <SelectItem value="__none__" disabled>
                        No zones available
                      </SelectItem>
                    )}
                    {zones.map((zone) => (
                      <SelectItem key={zone.id} value={zone.id}>
                        {zone.name} — {zone.city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="submit"
                data-ocid="auth.submit_button"
                disabled={registerDriver.isPending}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold mt-2"
              >
                {registerDriver.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                    Submitting...
                  </>
                ) : (
                  "Submit Driver Application"
                )}
              </Button>
              <p className="text-xs text-center text-muted-foreground pt-1">
                Your profile will be reviewed by an admin before you can start
                accepting rides.
              </p>
            </form>
          </motion.div>
        )}
      </div>
    </div>
  );
}
