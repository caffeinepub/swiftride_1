import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Zone {
    id: string;
    basefare: bigint;
    city: string;
    name: string;
    perKmRate: bigint;
}
export interface Ride {
    id: string;
    status: RideStatus;
    completedAt?: bigint;
    driverId?: Principal;
    vehicleType: VehicleType;
    driverRating?: bigint;
    dropZoneId: string;
    riderId: Principal;
    cancelledAt?: bigint;
    actualFare?: bigint;
    pickupAddress: string;
    pickupZoneId: string;
    estimatedFare: bigint;
    acceptedAt?: bigint;
    dropAddress: string;
    requestedAt: bigint;
}
export interface RiderProfile {
    userId: Principal;
    name: string;
    createdAt: bigint;
    phone: string;
    totalRides: bigint;
    zoneId: string;
}
export interface DriverProfile {
    status: DriverStatus;
    totalRatings: bigint;
    vehicleType: VehicleType;
    licensePlate: string;
    userId: Principal;
    name: string;
    createdAt: bigint;
    isAvailable: boolean;
    averageRating: number;
    totalEarnings: bigint;
    phone: string;
    zoneId: string;
}
export interface UserProfile {
    name: string;
    phone: string;
}
export enum DriverStatus {
    Approved = "Approved",
    Suspended = "Suspended",
    Pending = "Pending"
}
export enum RideStatus {
    Searching = "Searching",
    Cancelled = "Cancelled",
    InProgress = "InProgress",
    DriverAssigned = "DriverAssigned",
    Completed = "Completed"
}
export enum UserRole {
    Driver = "Driver",
    Rider = "Rider",
    Admin = "Admin"
}
export enum UserRole__1 {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum VehicleType {
    Cab = "Cab",
    Auto = "Auto",
    Bike = "Bike"
}
export interface backendInterface {
    acceptRide(rideId: string): Promise<void>;
    addAdmin(principal: Principal): Promise<void>;
    approveDriver(driverId: Principal): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole__1): Promise<void>;
    cancelRide(rideId: string): Promise<void>;
    completeRide(rideId: string): Promise<void>;
    createZone(name: string, city: string, basefare: bigint, perKmRate: bigint): Promise<void>;
    getActiveRide(): Promise<Ride | null>;
    getAllDrivers(): Promise<Array<DriverProfile>>;
    getAllRides(): Promise<Array<Ride>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole__1>;
    getDriverProfile(): Promise<DriverProfile | null>;
    getDriverProfileById(driverId: Principal): Promise<DriverProfile | null>;
    getEstimatedFare(pickupZoneId: string, dropZoneId: string, vehicleType: VehicleType): Promise<bigint>;
    getRideById(rideId: string): Promise<Ride | null>;
    getRideHistory(): Promise<Array<Ride>>;
    getRiderProfile(): Promise<RiderProfile | null>;
    getRiderRole(): Promise<UserRole | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getZone(id: string): Promise<Zone | null>;
    getZones(): Promise<Array<Zone>>;
    isCallerAdmin(): Promise<boolean>;
    registerDriver(name: string, phone: string, vehicleType: VehicleType, licensePlate: string, zoneId: string): Promise<void>;
    registerRider(name: string, phone: string, zoneId: string): Promise<void>;
    requestRide(pickupZoneId: string, dropZoneId: string, pickupAddress: string, dropAddress: string, vehicleType: VehicleType): Promise<Ride>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    startRide(rideId: string): Promise<void>;
    submitRating(rideId: string, stars: bigint): Promise<void>;
    suspendDriver(driverId: Principal): Promise<void>;
    updateDriverAvailability(isAvailable: boolean): Promise<void>;
}
