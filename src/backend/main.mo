import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Migration "migration";

(with migration = Migration.run)
actor {
  type EmergencyStatus = {
    #active;
    #resolved;
  };

  type Severity = {
    #low;
    #medium;
    #high;
    #critical;
  };

  type VolunteerStatus = {
    #available;
    #busy;
    #unavailable;
  };

  type Language = {
    #tamil;
    #english;
  };

  type AlertChannel = {
    #sms;
    #voice;
    #push;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    phone : Text;
    location : Text;
    appRole : Text;
  };

  type Emergency = {
    id : Nat;
    emergencyType : Text;
    location : Text;
    description : Text;
    status : EmergencyStatus;
    severity : Severity;
    timestamp : Int;
    createdBy : Principal;
  };

  type Volunteer = {
    id : Nat;
    userPrincipal : Principal;
    phone : Text;
    location : Text;
    status : VolunteerStatus;
    assignedEmergency : ?Nat;
  };

  type Alert = {
    id : Nat;
    alertType : Text;
    location : Text;
    message : Text;
    language : Language;
    channel : AlertChannel;
    timestamp : Int;
    createdBy : Principal;
  };

  type SmsLog = {
    id : Nat;
    recipient : Text;
    message : Text;
    status : Text;
    timestamp : Int;
  };

  type Stats = {
    total_emergencies : Nat;
    active_emergencies : Nat;
    resolved_emergencies : Nat;
    available_volunteers : Nat;
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextEmergencyId = 1;
  var nextVolunteerId = 1;
  var nextAlertId = 1;
  var nextSmsLogId = 1;

  let emergencies = Map.empty<Nat, Emergency>();
  let volunteers = Map.empty<Nat, Volunteer>();
  let alerts = Map.empty<Nat, Alert>();
  let smsLogs = Map.empty<Nat, SmsLog>();

  public type Email = Text;
  public type Password = Text;
  public type Token = Text;

  func isAuthorityOfficer(caller : Principal) : Bool {
    switch (userProfiles.get(caller)) {
      case (?profile) { profile.appRole == "authority_officer" or profile.appRole == "admin" };
      case null { false };
    };
  };

  func isVolunteer(caller : Principal) : Bool {
    switch (userProfiles.get(caller)) {
      case (?profile) { profile.appRole == "volunteer" };
      case null { false };
    };
  };

  public shared ({ caller }) func login(email : Email, password : Password) : async Token {
    "session_token_" # caller.toText();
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

  public shared ({ caller }) func createEmergency(
    emergencyType : Text,
    location : Text,
    description : Text,
    severity : Severity
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create emergencies");
    };

    if (not isAuthorityOfficer(caller)) {
      Runtime.trap("Unauthorized: Only authority officers can create emergencies");
    };

    let emergency : Emergency = {
      id = nextEmergencyId;
      emergencyType;
      location;
      description;
      status = #active;
      severity;
      timestamp = 0;
      createdBy = caller;
    };
    emergencies.add(nextEmergencyId, emergency);
    let id = nextEmergencyId;
    nextEmergencyId += 1;
    id;
  };

  public query ({ caller }) func listEmergencies() : async [Emergency] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can list emergencies");
    };
    emergencies.values().toArray();
  };

  public query ({ caller }) func getEmergency(id : Nat) : async ?Emergency {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view emergencies");
    };
    emergencies.get(id);
  };

  public shared ({ caller }) func updateEmergencyStatus(id : Nat, status : EmergencyStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can update emergencies");
    };

    if (not isAuthorityOfficer(caller)) {
      Runtime.trap("Unauthorized: Only authority officers can update emergency status");
    };

    switch (emergencies.get(id)) {
      case (?emergency) {
        let updated : Emergency = {
          id = emergency.id;
          emergencyType = emergency.emergencyType;
          location = emergency.location;
          description = emergency.description;
          status;
          severity = emergency.severity;
          timestamp = emergency.timestamp;
          createdBy = emergency.createdBy;
        };
        emergencies.add(id, updated);
      };
      case null {
        Runtime.trap("Emergency not found");
      };
    };
  };

  public shared ({ caller }) func registerVolunteer(phone : Text, location : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can register as volunteers");
    };

    let volunteer : Volunteer = {
      id = nextVolunteerId;
      userPrincipal = caller;
      phone;
      location;
      status = #available;
      assignedEmergency = null;
    };
    volunteers.add(nextVolunteerId, volunteer);
    let id = nextVolunteerId;
    nextVolunteerId += 1;
    id;
  };

  public query ({ caller }) func listVolunteers() : async [Volunteer] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can list volunteers");
    };
    volunteers.values().toArray();
  };

  public query ({ caller }) func getVolunteer(id : Nat) : async ?Volunteer {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view volunteers");
    };
    volunteers.get(id);
  };

  public shared ({ caller }) func updateVolunteerStatus(id : Nat, status : VolunteerStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can update volunteer status");
    };

    switch (volunteers.get(id)) {
      case (?volunteer) {
        if (volunteer.userPrincipal != caller and not isAuthorityOfficer(caller)) {
          Runtime.trap("Unauthorized: Can only update your own volunteer status");
        };

        let updated : Volunteer = {
          id = volunteer.id;
          userPrincipal = volunteer.userPrincipal;
          phone = volunteer.phone;
          location = volunteer.location;
          status;
          assignedEmergency = volunteer.assignedEmergency;
        };
        volunteers.add(id, updated);
      };
      case null {
        Runtime.trap("Volunteer not found");
      };
    };
  };

  public shared ({ caller }) func assignVolunteerToEmergency(volunteerId : Nat, emergencyId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can assign volunteers");
    };

    if (not isAuthorityOfficer(caller)) {
      Runtime.trap("Unauthorized: Only authority officers can assign volunteers");
    };

    switch (volunteers.get(volunteerId)) {
      case (?volunteer) {
        let updated : Volunteer = {
          id = volunteer.id;
          userPrincipal = volunteer.userPrincipal;
          phone = volunteer.phone;
          location = volunteer.location;
          status = #busy;
          assignedEmergency = ?emergencyId;
        };
        volunteers.add(volunteerId, updated);
      };
      case null {
        Runtime.trap("Volunteer not found");
      };
    };
  };

  public shared ({ caller }) func createAlert(
    alertType : Text,
    location : Text,
    message : Text,
    language : Language,
    channel : AlertChannel
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create alerts");
    };

    if (not isAuthorityOfficer(caller)) {
      Runtime.trap("Unauthorized: Only authority officers can create alerts");
    };

    let alert : Alert = {
      id = nextAlertId;
      alertType;
      location;
      message;
      language;
      channel;
      timestamp = 0;
      createdBy = caller;
    };
    alerts.add(nextAlertId, alert);
    let id = nextAlertId;
    nextAlertId += 1;
    id;
  };

  public query ({ caller }) func listAlerts() : async [Alert] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can list alerts");
    };
    alerts.values().toArray();
  };

  public query ({ caller }) func getAlert(id : Nat) : async ?Alert {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view alerts");
    };
    alerts.get(id);
  };

  public shared ({ caller }) func createSmsLog(recipient : Text, message : Text, status : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create SMS logs");
    };

    if (not isAuthorityOfficer(caller)) {
      Runtime.trap("Unauthorized: Only authority officers can create SMS logs");
    };

    let smsLog : SmsLog = {
      id = nextSmsLogId;
      recipient;
      message;
      status;
      timestamp = 0;
    };
    smsLogs.add(nextSmsLogId, smsLog);
    let id = nextSmsLogId;
    nextSmsLogId += 1;
    id;
  };

  public query ({ caller }) func listSmsLogs() : async [SmsLog] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can list SMS logs");
    };
    smsLogs.values().toArray();
  };

  public query ({ caller }) func getSmsLog(id : Nat) : async ?SmsLog {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view SMS logs");
    };
    smsLogs.get(id);
  };

  public query ({ caller }) func getDashboardStats() : async Stats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view dashboard stats");
    };

    var totalEmergencies = 0;
    var activeEmergencies = 0;
    var resolvedEmergencies = 0;

    for (emergency in emergencies.values()) {
      totalEmergencies += 1;
      switch (emergency.status) {
        case (#active) { activeEmergencies += 1 };
        case (#resolved) { resolvedEmergencies += 1 };
      };
    };

    var availableVolunteers = 0;
    for (volunteer in volunteers.values()) {
      switch (volunteer.status) {
        case (#available) { availableVolunteers += 1 };
        case _ {};
      };
    };

    {
      total_emergencies = totalEmergencies;
      active_emergencies = activeEmergencies;
      resolved_emergencies = resolvedEmergencies;
      available_volunteers = availableVolunteers;
    };
  };
};
