import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { VehicleType } from "../backend.d";
import { useActor } from "./useActor";

// ─── Zones ──────────────────────────────────────────────────────
export function useGetZones() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["zones"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getZones();
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

// ─── Roles ──────────────────────────────────────────────────────
export function useGetRiderRole() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["riderRole"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getRiderRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Rider ──────────────────────────────────────────────────────
export function useGetRiderProfile() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["riderProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getRiderProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRegisterRider() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      phone,
      zoneId,
    }: {
      name: string;
      phone: string;
      zoneId: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.registerRider(name, phone, zoneId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["riderProfile"] });
      queryClient.invalidateQueries({ queryKey: ["riderRole"] });
    },
  });
}

// ─── Driver ─────────────────────────────────────────────────────
export function useGetDriverProfile() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["driverProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDriverProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRegisterDriver() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      phone,
      vehicleType,
      licensePlate,
      zoneId,
    }: {
      name: string;
      phone: string;
      vehicleType: VehicleType;
      licensePlate: string;
      zoneId: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.registerDriver(
        name,
        phone,
        vehicleType,
        licensePlate,
        zoneId,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["driverProfile"] });
      queryClient.invalidateQueries({ queryKey: ["riderRole"] });
    },
  });
}

export function useUpdateDriverAvailability() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (isAvailable: boolean) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateDriverAvailability(isAvailable);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["driverProfile"] });
    },
  });
}

// ─── Rides ──────────────────────────────────────────────────────
export function useGetActiveRide() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["activeRide"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getActiveRide();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 3000,
  });
}

export function useGetRideHistory() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["rideHistory"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRideHistory();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRequestRide() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      pickupZoneId,
      dropZoneId,
      pickupAddress,
      dropAddress,
      vehicleType,
    }: {
      pickupZoneId: string;
      dropZoneId: string;
      pickupAddress: string;
      dropAddress: string;
      vehicleType: VehicleType;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.requestRide(
        pickupZoneId,
        dropZoneId,
        pickupAddress,
        dropAddress,
        vehicleType,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeRide"] });
      queryClient.invalidateQueries({ queryKey: ["rideHistory"] });
    },
  });
}

export function useGetEstimatedFare() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      pickupZoneId,
      dropZoneId,
      vehicleType,
    }: {
      pickupZoneId: string;
      dropZoneId: string;
      vehicleType: VehicleType;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.getEstimatedFare(pickupZoneId, dropZoneId, vehicleType);
    },
  });
}

export function useAcceptRide() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (rideId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.acceptRide(rideId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeRide"] });
    },
  });
}

export function useStartRide() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (rideId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.startRide(rideId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeRide"] });
    },
  });
}

export function useCompleteRide() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (rideId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.completeRide(rideId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeRide"] });
      queryClient.invalidateQueries({ queryKey: ["rideHistory"] });
      queryClient.invalidateQueries({ queryKey: ["driverProfile"] });
    },
  });
}

export function useCancelRide() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (rideId: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.cancelRide(rideId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeRide"] });
      queryClient.invalidateQueries({ queryKey: ["rideHistory"] });
    },
  });
}

export function useSubmitRating() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      rideId,
      stars,
    }: { rideId: string; stars: bigint }) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitRating(rideId, stars);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rideHistory"] });
    },
  });
}

// ─── Admin ──────────────────────────────────────────────────────
export function useGetAllDrivers() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allDrivers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllDrivers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllRides() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allRides"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRides();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useApproveDriver() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (driverId: string) => {
      if (!actor) throw new Error("Not connected");
      const { Principal } = await import("@icp-sdk/core/principal");
      return actor.approveDriver(Principal.fromText(driverId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allDrivers"] });
    },
  });
}

export function useSuspendDriver() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (driverId: string) => {
      if (!actor) throw new Error("Not connected");
      const { Principal } = await import("@icp-sdk/core/principal");
      return actor.suspendDriver(Principal.fromText(driverId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allDrivers"] });
    },
  });
}
