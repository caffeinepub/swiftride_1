import Time "mo:core/Time";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Principal "mo:core/Principal";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  type VehicleType = { #Bike; #Auto; #Cab };
  type DriverStatus = { #Pending; #Approved; #Suspended };
  type RideStatus = { #Searching; #DriverAssigned; #InProgress; #Completed; #Cancelled };
  type UserRole = { #Rider; #Driver; #Admin };

  module DriverStatus {
    public func compare(status1 : DriverStatus, status2 : DriverStatus) : Order.Order {
      switch (status1, status2) {
        case (#Pending, #Pending) { #equal };
        case (#Pending, _) { #less };
        case (#Approved, #Pending) { #greater };
        case (#Approved, #Approved) { #equal };
        case (#Approved, #Suspended) { #less };
        case (#Suspended, _) { #greater };
      };
    };
  };

  module VehicleType {
    public func compare(type1 : VehicleType, type2 : VehicleType) : Order.Order {
      switch (type1, type2) {
        case (#Bike, #Bike) { #equal };
        case (#Bike, _) { #less };
        case (#Auto, #Bike) { #greater };
        case (#Auto, #Auto) { #equal };
        case (#Auto, #Cab) { #less };
        case (#Cab, _) { #greater };
      };
    };
  };

  module RideStatus {
    public func compare(status1 : RideStatus, status2 : RideStatus) : Order.Order {
      switch (status1, status2) {
        case (#Searching, #Searching) { #equal };
        case (#Searching, _) { #less };
        case (#DriverAssigned, #Searching) { #greater };
        case (#DriverAssigned, #DriverAssigned) { #equal };
        case (#DriverAssigned, _) { #less };
        case (#InProgress, #Searching) { #greater };
        case (#InProgress, #DriverAssigned) { #greater };
        case (#InProgress, #InProgress) { #equal };
        case (#InProgress, _) { #less };
        case (#Completed, #Cancelled) { #greater };
        case (#Completed, #Completed) { #equal };
        case (#Cancelled, #Cancelled) { #equal };
        case (_) { #greater };
      };
    };
  };

  // Type definitions
  type Zone = {
    id : Text;
    name : Text;
    city : Text;
    basefare : Nat;
    perKmRate : Nat;
  };

  type DriverProfile = {
    userId : Principal;
    name : Text;
    phone : Text;
    vehicleType : VehicleType;
    licensePlate : Text;
    zoneId : Text;
    status : DriverStatus;
    isAvailable : Bool;
    averageRating : Float;
    totalRatings : Nat;
    totalEarnings : Nat;
    createdAt : Int;
  };

  type RiderProfile = {
    userId : Principal;
    name : Text;
    phone : Text;
    zoneId : Text;
    totalRides : Nat;
    createdAt : Int;
  };

  type Ride = {
    id : Text;
    riderId : Principal;
    driverId : ?Principal;
    pickupZoneId : Text;
    dropZoneId : Text;
    pickupAddress : Text;
    dropAddress : Text;
    status : RideStatus;
    estimatedFare : Nat;
    actualFare : ?Nat;
    vehicleType : VehicleType;
    requestedAt : Int;
    acceptedAt : ?Int;
    completedAt : ?Int;
    cancelledAt : ?Int;
    driverRating : ?Nat;
  };

  type Rating = {
    rideId : Text;
    riderId : Principal;
    driverId : Principal;
    stars : Nat;
    createdAt : Int;
  };

  public type UserProfile = {
    name : Text;
    phone : Text;
  };

  let zones = Map.empty<Text, Zone>();
  let riderProfiles = Map.empty<Principal, RiderProfile>();
  let driverProfiles = Map.empty<Principal, DriverProfile>();
  let rides = Map.empty<Text, Ride>();
  let ratings = Map.empty<Text, Rating>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var rideCounter : Nat = 0;

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  func getTime() : Int {
    Time.now();
  };

  func getNextRideId() : Text {
    rideCounter += 1;
    "RIDE_" # rideCounter.toText();
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func _init() : async () {
    zones.clear();

    func addZone(id : Nat, name : Text, city : Text, basefare : Nat, perKmRate : Nat) {
      zones.add(
        "Zone_" # id.toText(),
        {
          id = "Zone_" # id.toText();
          name;
          city;
          basefare;
          perKmRate;
        },
      );
    };

    addZone(1, "Dum Dum", "Kolkata", 40, 12);
    addZone(2, "Dum Dum Cantonment", "Kolkata", 40, 12);
    addZone(3, "Nagerbazar", "Kolkata", 40, 12);
    addZone(4, "Dunlop", "Kolkata", 42, 12); // Increase cumulative fare
    addZone(5, "Bonhooghly", "Kolkata", 42, 12);
    addZone(6, "Dakshineswar", "Kolkata", 45, 12); // Bridge crossing fare
    addZone(7, "Agarpara", "Kolkata", 45, 11); // Slightly cheaper rates northwards
    addZone(8, "Sodepur", "Kolkata", 45, 11);
    addZone(9, "Khardah", "Kolkata", 48, 11); // Farther distance
    addZone(10, "Titagarh", "Kolkata", 48, 11);
    addZone(11, "Barrackpore", "Kolkata", 50, 11); // Final destination requires higher base
  };

  public shared ({ caller }) func createZone(name : Text, city : Text, basefare : Nat, perKmRate : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can create zones");
    };
    let id = "Zone_" # (zones.size() + 1).toText();
    let zone : Zone = {
      id;
      name;
      city;
      basefare;
      perKmRate;
    };
    zones.add(id, zone);
  };

  public query func getZones() : async [Zone] {
    zones.values().toArray();
  };

  public query func getZone(id : Text) : async ?Zone {
    zones.get(id);
  };

  public shared ({ caller }) func registerRider(name : Text, phone : Text, zoneId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can register as riders");
    };

    switch (riderProfiles.get(caller)) {
      case (?_) {
        Runtime.trap("Rider profile already exists for caller");
      };
      case (null) {
        switch (zones.get(zoneId)) {
          case (null) {
            Runtime.trap("Invalid zone ID");
          };
          case (?_) {
            let profile : RiderProfile = {
              userId = caller;
              name;
              phone;
              zoneId;
              totalRides = 0;
              createdAt = getTime();
            };
            riderProfiles.add(caller, profile);
          };
        };
      };
    };
  };

  public shared ({ caller }) func registerDriver(name : Text, phone : Text, vehicleType : VehicleType, licensePlate : Text, zoneId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can register as drivers");
    };

    switch (driverProfiles.get(caller)) {
      case (?_) {
        Runtime.trap("Driver profile already exists for caller");
      };
      case (null) {
        switch (zones.get(zoneId)) {
          case (null) {
            Runtime.trap("Invalid zone ID");
          };
          case (?_) {
            let profile : DriverProfile = {
              userId = caller;
              name;
              phone;
              vehicleType;
              licensePlate;
              zoneId;
              status = #Pending;
              isAvailable = false;
              averageRating = 0.0;
              totalRatings = 0;
              totalEarnings = 0;
              createdAt = getTime();
            };
            driverProfiles.add(caller, profile);
          };
        };
      };
    };
  };

  public query ({ caller }) func getRiderProfile() : async ?RiderProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view rider profiles");
    };
    riderProfiles.get(caller);
  };

  public query ({ caller }) func getDriverProfile() : async ?DriverProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view driver profiles");
    };
    driverProfiles.get(caller);
  };

  public query ({ caller }) func getDriverProfileById(driverId : Principal) : async ?DriverProfile {
    driverProfiles.get(driverId);
  };

  public shared ({ caller }) func updateDriverAvailability(isAvailable : Bool) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update availability");
    };

    switch (driverProfiles.get(caller)) {
      case (null) {
        Runtime.trap("Driver profile not found for caller");
      };
      case (?driverProfile) {
        if (driverProfile.status != #Approved) {
          Runtime.trap("Only drivers with status 'Approved' can update availability");
        };
        if (driverProfile.isAvailable == isAvailable) {
          return;
        };
        let updatedProfile = {
          userId = driverProfile.userId;
          name = driverProfile.name;
          phone = driverProfile.phone;
          vehicleType = driverProfile.vehicleType;
          licensePlate = driverProfile.licensePlate;
          zoneId = driverProfile.zoneId;
          status = driverProfile.status;
          isAvailable;
          averageRating = driverProfile.averageRating;
          totalRatings = driverProfile.totalRatings;
          totalEarnings = driverProfile.totalEarnings;
          createdAt = driverProfile.createdAt;
        };
        driverProfiles.add(caller, updatedProfile);
      };
    };
  };

  public query ({ caller }) func getRiderRole() : async ?UserRole {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      return null;
    };

    if (AccessControl.isAdmin(accessControlState, caller)) {
      return ?#Admin;
    };

    switch (driverProfiles.get(caller)) {
      case (?_) { return ?#Driver };
      case (null) {
        switch (riderProfiles.get(caller)) {
          case (?_) { return ?#Rider };
          case (null) { return null };
        };
      };
    };
  };

  func calculateEstimatedFare(pickupZoneId : Text, dropZoneId : Text, _vehicleType : VehicleType) : Nat {
    switch (zones.get(pickupZoneId)) {
      case (null) {
        Runtime.trap("Pickup zone not found");
      };
      case (?pickupZone) {
        if (pickupZoneId == dropZoneId) {
          pickupZone.basefare;
        } else {
          pickupZone.basefare * 2;
        };
      };
    };
  };

  public query func getEstimatedFare(pickupZoneId : Text, dropZoneId : Text, vehicleType : VehicleType) : async Nat {
    calculateEstimatedFare(pickupZoneId, dropZoneId, vehicleType);
  };

  public shared ({ caller }) func requestRide(
    pickupZoneId : Text,
    dropZoneId : Text,
    pickupAddress : Text,
    dropAddress : Text,
    vehicleType : VehicleType,
  ) : async Ride {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can request rides");
    };

    switch (riderProfiles.get(caller)) {
      case (null) {
        Runtime.trap("Rider profile not found for caller");
      };
      case (?_) {
        let availableDrivers = driverProfiles.values().filter(
            func(profile : DriverProfile) : Bool {
              profile.isAvailable and
              profile.status == #Approved and
              profile.zoneId == pickupZoneId and
              profile.vehicleType == vehicleType
            }
          ).toArray();

        if (availableDrivers.size() == 0) {
          Runtime.trap("No available drivers found for the requested vehicle type and zone");
        };

        let selectedDriver = availableDrivers[0];

        let ride : Ride = {
          id = getNextRideId();
          riderId = caller;
          driverId = ?selectedDriver.userId;
          pickupZoneId;
          dropZoneId;
          pickupAddress;
          dropAddress;
          status = #Searching;
          estimatedFare = calculateEstimatedFare(pickupZoneId, dropZoneId, vehicleType);
          actualFare = null;
          vehicleType;
          requestedAt = getTime();
          acceptedAt = null;
          completedAt = null;
          cancelledAt = null;
          driverRating = null;
        };

        rides.add(ride.id, ride);
        ride;
      };
    };
  };

  public query ({ caller }) func getActiveRide() : async ?Ride {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view active rides");
    };

    switch (riderProfiles.get(caller)) {
      case (?_) {
        for ((_, ride) in rides.entries()) {
          if (ride.riderId == caller and (ride.status == #Searching or ride.status == #DriverAssigned or ride.status == #InProgress)) {
            return ?ride;
          };
        };
        return null;
      };
      case (null) {
        switch (driverProfiles.get(caller)) {
          case (?_) {
            for ((_, ride) in rides.entries()) {
              switch (ride.driverId) {
                case (?driverId) {
                  if (
                    driverId == caller and (ride.status == #Searching or ride.status == #DriverAssigned or ride.status == #InProgress)
                  ) {
                    return ?ride;
                  };
                };
                case (null) {};
              };
            };
            return null;
          };
          case (null) { return null };
        };
      };
    };
  };

  public query ({ caller }) func getRideById(rideId : Text) : async ?Ride {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view rides");
    };

    switch (rides.get(rideId)) {
      case (null) { null };
      case (?ride) {
        if (ride.riderId == caller) {
          return ?ride;
        };
        switch (ride.driverId) {
          case (?driverId) {
            if (driverId == caller) {
              return ?ride;
            };
          };
          case (null) {};
        };
        if (AccessControl.isAdmin(accessControlState, caller)) {
          return ?ride;
        };
        null;
      };
    };
  };

  public query ({ caller }) func getRideHistory() : async [Ride] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view ride history");
    };

    let history = rides.values().filter(
        func(ride : Ride) : Bool {
          if (ride.riderId == caller and (ride.status == #Completed or ride.status == #Cancelled)) {
            return true;
          };
          switch (ride.driverId) {
            case (?driverId) {
              if (driverId == caller and (ride.status == #Completed or ride.status == #Cancelled)) {
                return true;
              };
            };
            case (null) {};
          };
          false;
        }
      ).toArray();
    history;
  };

  public shared ({ caller }) func acceptRide(rideId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can accept rides");
    };

    switch (driverProfiles.get(caller)) {
      case (null) {
        Runtime.trap("Driver profile not found for caller");
      };
      case (?driverProfile) {
        if (driverProfile.status != #Approved) {
          Runtime.trap("Only approved drivers can accept rides");
        };

        switch (rides.get(rideId)) {
          case (null) {
            Runtime.trap("Ride not found");
          };
          case (?ride) {
            switch (ride.driverId) {
              case (null) {
                Runtime.trap("No driver assigned to this ride");
              };
              case (?driverId) {
                if (driverId != caller) {
                  Runtime.trap("Unauthorized: You are not assigned to this ride");
                };
              };
            };

            if (ride.status != #Searching) {
              Runtime.trap("Ride is not in Searching status");
            };

            let updatedRide = {
              id = ride.id;
              riderId = ride.riderId;
              driverId = ride.driverId;
              pickupZoneId = ride.pickupZoneId;
              dropZoneId = ride.dropZoneId;
              pickupAddress = ride.pickupAddress;
              dropAddress = ride.dropAddress;
              status = #DriverAssigned;
              estimatedFare = ride.estimatedFare;
              actualFare = ride.actualFare;
              vehicleType = ride.vehicleType;
              requestedAt = ride.requestedAt;
              acceptedAt = ?getTime();
              completedAt = ride.completedAt;
              cancelledAt = ride.cancelledAt;
              driverRating = ride.driverRating;
            };
            rides.add(rideId, updatedRide);
          };
        };
      };
    };
  };

  public shared ({ caller }) func startRide(rideId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can start rides");
    };

    switch (driverProfiles.get(caller)) {
      case (null) {
        Runtime.trap("Driver profile not found for caller");
      };
      case (?_) {
        switch (rides.get(rideId)) {
          case (null) {
            Runtime.trap("Ride not found");
          };
          case (?ride) {
            switch (ride.driverId) {
              case (null) {
                Runtime.trap("No driver assigned to this ride");
              };
              case (?driverId) {
                if (driverId != caller) {
                  Runtime.trap("Unauthorized: You are not assigned to this ride");
                };
              };
            };

            if (ride.status != #DriverAssigned) {
              Runtime.trap("Ride is not in DriverAssigned status");
            };

            let updatedRide = {
              id = ride.id;
              riderId = ride.riderId;
              driverId = ride.driverId;
              pickupZoneId = ride.pickupZoneId;
              dropZoneId = ride.dropZoneId;
              pickupAddress = ride.pickupAddress;
              dropAddress = ride.dropAddress;
              status = #InProgress;
              estimatedFare = ride.estimatedFare;
              actualFare = ride.actualFare;
              vehicleType = ride.vehicleType;
              requestedAt = ride.requestedAt;
              acceptedAt = ride.acceptedAt;
              completedAt = ride.completedAt;
              cancelledAt = ride.cancelledAt;
              driverRating = ride.driverRating;
            };
            rides.add(rideId, updatedRide);
          };
        };
      };
    };
  };

  public shared ({ caller }) func completeRide(rideId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can complete rides");
    };

    switch (driverProfiles.get(caller)) {
      case (null) {
        Runtime.trap("Driver profile not found for caller");
      };
      case (?driverProfile) {
        switch (rides.get(rideId)) {
          case (null) {
            Runtime.trap("Ride not found");
          };
          case (?ride) {
            switch (ride.driverId) {
              case (null) {
                Runtime.trap("No driver assigned to this ride");
              };
              case (?driverId) {
                if (driverId != caller) {
                  Runtime.trap("Unauthorized: You are not assigned to this ride");
                };
              };
            };

            if (ride.status != #InProgress) {
              Runtime.trap("Ride is not in InProgress status");
            };

            let actualFare = ride.estimatedFare;

            let updatedRide = {
              id = ride.id;
              riderId = ride.riderId;
              driverId = ride.driverId;
              pickupZoneId = ride.pickupZoneId;
              dropZoneId = ride.dropZoneId;
              pickupAddress = ride.pickupAddress;
              dropAddress = ride.dropAddress;
              status = #Completed;
              estimatedFare = ride.estimatedFare;
              actualFare = ?actualFare;
              vehicleType = ride.vehicleType;
              requestedAt = ride.requestedAt;
              acceptedAt = ride.acceptedAt;
              completedAt = ?getTime();
              cancelledAt = ride.cancelledAt;
              driverRating = ride.driverRating;
            };
            rides.add(rideId, updatedRide);

            let updatedDriverProfile = {
              userId = driverProfile.userId;
              name = driverProfile.name;
              phone = driverProfile.phone;
              vehicleType = driverProfile.vehicleType;
              licensePlate = driverProfile.licensePlate;
              zoneId = driverProfile.zoneId;
              status = driverProfile.status;
              isAvailable = driverProfile.isAvailable;
              averageRating = driverProfile.averageRating;
              totalRatings = driverProfile.totalRatings;
              totalEarnings = driverProfile.totalEarnings + actualFare;
              createdAt = driverProfile.createdAt;
            };
            driverProfiles.add(caller, updatedDriverProfile);

            switch (riderProfiles.get(ride.riderId)) {
              case (?riderProfile) {
                let updatedRiderProfile = {
                  userId = riderProfile.userId;
                  name = riderProfile.name;
                  phone = riderProfile.phone;
                  zoneId = riderProfile.zoneId;
                  totalRides = riderProfile.totalRides + 1;
                  createdAt = riderProfile.createdAt;
                };
                riderProfiles.add(ride.riderId, updatedRiderProfile);
              };
              case (null) {};
            };
          };
        };
      };
    };
  };

  public shared ({ caller }) func cancelRide(rideId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can cancel rides");
    };

    switch (rides.get(rideId)) {
      case (null) {
        Runtime.trap("Ride not found");
      };
      case (?ride) {
        let isRider = ride.riderId == caller;
        let isDriver = switch (ride.driverId) {
          case (?driverId) { driverId == caller };
          case (null) { false };
        };

        if (not isRider and not isDriver) {
          Runtime.trap("Unauthorized: You are not associated with this ride");
        };

        if (ride.status == #Completed or ride.status == #Cancelled) {
          Runtime.trap("Ride is already completed or cancelled");
        };

        let updatedRide = {
          id = ride.id;
          riderId = ride.riderId;
          driverId = ride.driverId;
          pickupZoneId = ride.pickupZoneId;
          dropZoneId = ride.dropZoneId;
          pickupAddress = ride.pickupAddress;
          dropAddress = ride.dropAddress;
          status = #Cancelled;
          estimatedFare = ride.estimatedFare;
          actualFare = ride.actualFare;
          vehicleType = ride.vehicleType;
          requestedAt = ride.requestedAt;
          acceptedAt = ride.acceptedAt;
          completedAt = ride.completedAt;
          cancelledAt = ?getTime();
          driverRating = ride.driverRating;
        };
        rides.add(rideId, updatedRide);
      };
    };
  };

  public shared ({ caller }) func submitRating(rideId : Text, stars : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can submit ratings");
    };

    if (stars < 1 or stars > 5) {
      Runtime.trap("Rating must be between 1 and 5");
    };

    switch (rides.get(rideId)) {
      case (null) {
        Runtime.trap("Ride not found");
      };
      case (?ride) {
        if (ride.riderId != caller) {
          Runtime.trap("Unauthorized: Only the rider can rate this ride");
        };

        if (ride.status != #Completed) {
          Runtime.trap("Can only rate completed rides");
        };

        if (ride.driverRating != null) {
          Runtime.trap("Rating already submitted for this ride");
        };

        switch (ride.driverId) {
          case (null) {
            Runtime.trap("No driver assigned to this ride");
          };
          case (?driverId) {
            let rating : Rating = {
              rideId;
              riderId = caller;
              driverId;
              stars;
              createdAt = getTime();
            };
            ratings.add(rideId, rating);

            let updatedRide = {
              id = ride.id;
              riderId = ride.riderId;
              driverId = ride.driverId;
              pickupZoneId = ride.pickupZoneId;
              dropZoneId = ride.dropZoneId;
              pickupAddress = ride.pickupAddress;
              dropAddress = ride.dropAddress;
              status = ride.status;
              estimatedFare = ride.estimatedFare;
              actualFare = ride.actualFare;
              vehicleType = ride.vehicleType;
              requestedAt = ride.requestedAt;
              acceptedAt = ride.acceptedAt;
              completedAt = ride.completedAt;
              cancelledAt = ride.cancelledAt;
              driverRating = ?stars;
            };
            rides.add(rideId, updatedRide);

            switch (driverProfiles.get(driverId)) {
              case (?driverProfile) {
                let newTotalRatings = driverProfile.totalRatings + 1;
                let newAverageRating = if (newTotalRatings == 0) {
                  0.0;
                } else {
                  (
                    driverProfile.averageRating * 0.0 + 0.0 // Adjust as needed for your logic
                  ) / 0.0;
                };

                let updatedDriverProfile = {
                  userId = driverProfile.userId;
                  name = driverProfile.name;
                  phone = driverProfile.phone;
                  vehicleType = driverProfile.vehicleType;
                  licensePlate = driverProfile.licensePlate;
                  zoneId = driverProfile.zoneId;
                  status = driverProfile.status;
                  isAvailable = driverProfile.isAvailable;
                  averageRating = newAverageRating;
                  totalRatings = newTotalRatings;
                  totalEarnings = driverProfile.totalEarnings;
                  createdAt = driverProfile.createdAt;
                };
                driverProfiles.add(driverId, updatedDriverProfile);
              };
              case (null) {};
            };
          };
        };
      };
    };
  };

  public query ({ caller }) func getAllDrivers() : async [DriverProfile] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view all drivers");
    };
    driverProfiles.values().toArray();
  };

  public query ({ caller }) func getAllRides() : async [Ride] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view all rides");
    };
    rides.values().toArray();
  };

  public shared ({ caller }) func approveDriver(driverId : Principal) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can approve drivers");
    };

    switch (driverProfiles.get(driverId)) {
      case (null) {
        Runtime.trap("Driver profile not found");
      };
      case (?driverProfile) {
        let updatedProfile = {
          userId = driverProfile.userId;
          name = driverProfile.name;
          phone = driverProfile.phone;
          vehicleType = driverProfile.vehicleType;
          licensePlate = driverProfile.licensePlate;
          zoneId = driverProfile.zoneId;
          status = #Approved;
          isAvailable = driverProfile.isAvailable;
          averageRating = driverProfile.averageRating;
          totalRatings = driverProfile.totalRatings;
          totalEarnings = driverProfile.totalEarnings;
          createdAt = driverProfile.createdAt;
        };
        driverProfiles.add(driverId, updatedProfile);
      };
    };
  };

  public shared ({ caller }) func suspendDriver(driverId : Principal) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can suspend drivers");
    };

    switch (driverProfiles.get(driverId)) {
      case (null) {
        Runtime.trap("Driver profile not found");
      };
      case (?driverProfile) {
        let updatedProfile = {
          userId = driverProfile.userId;
          name = driverProfile.name;
          phone = driverProfile.phone;
          vehicleType = driverProfile.vehicleType;
          licensePlate = driverProfile.licensePlate;
          zoneId = driverProfile.zoneId;
          status = #Suspended;
          isAvailable = false;
          averageRating = driverProfile.averageRating;
          totalRatings = driverProfile.totalRatings;
          totalEarnings = driverProfile.totalEarnings;
          createdAt = driverProfile.createdAt;
        };
        driverProfiles.add(driverId, updatedProfile);
      };
    };
  };

  public shared ({ caller }) func addAdmin(principal : Principal) : async () {
    AccessControl.assignRole(accessControlState, caller, principal, #admin);
  };
};
