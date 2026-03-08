import Time "mo:core/Time";
import List "mo:core/List";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Migration "migration";

(with migration = Migration.run)
actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
    age : Nat;
    privacyConsent : Bool;
  };

  public type MoodEntry = {
    date : Text;
    mood : Nat;
    note : Text;
    timestamp : Int;
  };

  public type StressRecord = {
    date : Text;
    textScore : Nat;
    speechScore : Nat;
    cameraScore : Nat;
    questionnaireScore : Nat;
    combinedScore : Nat;
    timestamp : Int;
  };

  public type UserData = {
    var profile : ?UserProfile;
    var moodEntries : List.List<MoodEntry>;
    var stressRecords : List.List<StressRecord>;
  };

  let userDataMap = Map.empty<Principal, UserData>();

  func getOrCreateUserData(user : Principal) : UserData {
    switch (userDataMap.get(user)) {
      case (?data) { data };
      case (null) {
        let newData : UserData = {
          var profile = null;
          var moodEntries = List.empty<MoodEntry>();
          var stressRecords = List.empty<StressRecord>();
        };
        userDataMap.add(user, newData);
        newData;
      };
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    switch (userDataMap.get(caller)) {
      case (?data) { data.profile };
      case (null) { null };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    let data = getOrCreateUserData(caller);
    data.profile := ?profile;
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    switch (userDataMap.get(user)) {
      case (?data) { data.profile };
      case (null) { null };
    };
  };

  public shared ({ caller }) func addMoodEntry(date : Text, mood : Nat, note : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add mood entries");
    };
    let data = getOrCreateUserData(caller);
    let entry : MoodEntry = {
      date;
      mood;
      note;
      timestamp = Time.now();
    };
    data.moodEntries.add(entry);
  };

  public query ({ caller }) func getMoodEntries() : async [MoodEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view mood entries");
    };
    switch (userDataMap.get(caller)) {
      case (?data) { data.moodEntries.toArray() };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getRecentMoodEntries(days : Nat) : async [MoodEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view mood entries");
    };
    let now = Time.now();
    let dayNanos : Int = 24 * 60 * 60 * 1_000_000_000;
    let threshold = now - (days.toInt() * dayNanos);

    switch (userDataMap.get(caller)) {
      case (?data) {
        data.moodEntries.filter(
          func(entry) {
            entry.timestamp >= threshold;
          }
        ).toArray();
      };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func addStressRecord(
    date : Text,
    textScore : Nat,
    speechScore : Nat,
    cameraScore : Nat,
    questionnaireScore : Nat,
    combinedScore : Nat,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add stress records");
    };
    let data = getOrCreateUserData(caller);
    let record : StressRecord = {
      date;
      textScore;
      speechScore;
      cameraScore;
      questionnaireScore;
      combinedScore;
      timestamp = Time.now();
    };
    data.stressRecords.add(record);
  };

  public query ({ caller }) func getStressRecords() : async [StressRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stress records");
    };
    switch (userDataMap.get(caller)) {
      case (?data) { data.stressRecords.toArray() };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getRecentStressRecords(days : Nat) : async [StressRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stress records");
    };
    let now = Time.now();
    let dayNanos : Int = 24 * 60 * 60 * 1_000_000_000;
    let threshold = now - (days.toInt() * dayNanos);

    switch (userDataMap.get(caller)) {
      case (?data) {
        data.stressRecords.filter(
          func(record) {
            record.timestamp >= threshold;
          }
        ).toArray();
      };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func clearAllData() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can clear data");
    };
    userDataMap.remove(caller);
  };

  public query ({ caller }) func getLatestStressScore() : async ?Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stress scores");
    };
    switch (userDataMap.get(caller)) {
      case (?data) {
        if (data.stressRecords.isEmpty()) {
          null;
        } else {
          let records = data.stressRecords.toArray();
          var latest : ?StressRecord = null;
          var maxTimestamp : Int = 0;

          for (record in records.vals()) {
            if (record.timestamp > maxTimestamp) {
              maxTimestamp := record.timestamp;
              latest := ?record;
            };
          };

          latest.map(func(r) { r.combinedScore });
        };
      };
      case (null) { null };
    };
  };
};
