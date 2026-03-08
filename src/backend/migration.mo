import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";

module {
  public type UserProfile = {
    name : Text;
    age : Nat;
    privacyConsent : Bool;
  };

  public type OldStressRecord = {
    date : Text;
    textScore : Nat;
    questionnaireScore : Nat;
    combinedScore : Nat;
    timestamp : Int;
  };

  public type OldUserData = {
    var profile : ?UserProfile;
    var moodEntries : List.List<{ date : Text; mood : Nat; note : Text; timestamp : Int }>;
    var stressRecords : List.List<OldStressRecord>;
  };

  public type NewStressRecord = {
    date : Text;
    textScore : Nat;
    speechScore : Nat;
    cameraScore : Nat;
    questionnaireScore : Nat;
    combinedScore : Nat;
    timestamp : Int;
  };

  public type NewUserData = {
    var profile : ?UserProfile;
    var moodEntries : List.List<{ date : Text; mood : Nat; note : Text; timestamp : Int }>;
    var stressRecords : List.List<NewStressRecord>;
  };

  public type OldActor = {
    userDataMap : Map.Map<Principal, OldUserData>;
  };

  public type NewActor = {
    userDataMap : Map.Map<Principal, NewUserData>;
  };

  public func run(old : OldActor) : NewActor {
    let newUserDataMap = old.userDataMap.map<Principal, OldUserData, NewUserData>(
      func(_p, oldData) {
        let newStressRecords = oldData.stressRecords.map<OldStressRecord, NewStressRecord>(
          func(oldRecord) {
            {
              oldRecord with
              speechScore = 0;
              cameraScore = 0;
            };
          }
        );
        {
          var profile = oldData.profile;
          var moodEntries = oldData.moodEntries;
          var stressRecords = newStressRecords;
        };
      }
    );
    { userDataMap = newUserDataMap };
  };
};
