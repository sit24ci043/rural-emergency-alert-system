import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

module {
  type OldUserProfile = {
    name : Text;
    phone : Text;
    village : Text;
  };

  type OldIncident = {
    id : Nat;
    incidentType : Text;
    latitude : Float;
    longitude : Float;
    severity : {
      #low;
      #medium;
      #high;
      #critical;
    };
    description : Text;
    status : {
      #reported;
      #active;
      #resolved;
    };
    village : Text;
  };

  type OldAlert = {
    id : Nat;
    messageEnglish : Text;
    messageTamil : Text;
    radiusKm : Float;
    targetLat : Float;
    targetLng : Float;
    alertType : Text;
  };

  type OldVolunteer = {
    id : Nat;
    name : Text;
    phone : Text;
    skills : Text;
    status : {
      #available;
      #deployed;
      #unavailable;
    };
    village : Text;
  };

  type OldStats = {
    incidentsBySeverity : {
      low : Nat;
      medium : Nat;
      high : Nat;
      critical : Nat;
    };
    volunteersByStatus : {
      available : Nat;
      deployed : Nat;
      unavailable : Nat;
    };
  };

  type OldActor = {
    userProfiles : Map.Map<Principal, OldUserProfile>;
    nextIncidentId : Nat;
    incidents : Map.Map<Nat, OldIncident>;
    alerts : Map.Map<Nat, OldAlert>;
    nextAlertId : Nat;
    volunteers : Map.Map<Nat, OldVolunteer>;
    nextVolunteerId : Nat;
  };

  type NewEmergencyStatus = {
    #active;
    #resolved;
  };

  type NewSeverity = {
    #low;
    #medium;
    #high;
    #critical;
  };

  type NewVolunteerStatus = {
    #available;
    #busy;
    #unavailable;
  };

  type NewLanguage = {
    #tamil;
    #english;
  };

  type NewAlertChannel = {
    #sms;
    #voice;
    #push;
  };

  type NewUserProfile = {
    name : Text;
    email : Text;
    phone : Text;
    location : Text;
    appRole : Text;
  };

  type NewEmergency = {
    id : Nat;
    emergencyType : Text;
    location : Text;
    description : Text;
    status : NewEmergencyStatus;
    severity : NewSeverity;
    timestamp : Int;
    createdBy : Principal;
  };

  type NewVolunteer = {
    id : Nat;
    userPrincipal : Principal;
    phone : Text;
    location : Text;
    status : NewVolunteerStatus;
    assignedEmergency : ?Nat;
  };

  type NewAlert = {
    id : Nat;
    alertType : Text;
    location : Text;
    message : Text;
    language : NewLanguage;
    channel : NewAlertChannel;
    timestamp : Int;
    createdBy : Principal;
  };

  type NewSmsLog = {
    id : Nat;
    recipient : Text;
    message : Text;
    status : Text;
    timestamp : Int;
  };

  type NewActor = {
    userProfiles : Map.Map<Principal, NewUserProfile>;
    emergencies : Map.Map<Nat, NewEmergency>;
    nextEmergencyId : Nat;
    volunteers : Map.Map<Nat, NewVolunteer>;
    nextVolunteerId : Nat;
    alerts : Map.Map<Nat, NewAlert>;
    nextAlertId : Nat;
    smsLogs : Map.Map<Nat, NewSmsLog>;
    nextSmsLogId : Nat;
  };

  func mapUserProfile(_principal : Principal, old : OldUserProfile) : NewUserProfile {
    {
      name = old.name;
      email = "";
      phone = old.phone;
      location = old.village;
      appRole = "user";
    };
  };

  public func run(old : OldActor) : NewActor {
    let newUserProfiles = old.userProfiles.map<Principal, OldUserProfile, NewUserProfile>(mapUserProfile);

    { old with
      userProfiles = newUserProfiles;
      emergencies = Map.empty<Nat, NewEmergency>();
      volunteers = Map.empty<Nat, NewVolunteer>();
      alerts = Map.empty<Nat, NewAlert>();
      smsLogs = Map.empty<Nat, NewSmsLog>();
      nextEmergencyId = 1;
      nextVolunteerId = 1;
      nextAlertId = 1;
      nextSmsLogId = 1;
    };
  };
};
