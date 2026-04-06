import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import BlobStorage "blob-storage/Mixin";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";

actor {

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include BlobStorage();

  // ========== TYPES ==========

  type Voter = {
    id : Nat;
    aadhaarNumber : Text;
    fullName : Text;
    dateOfBirth : Text;
    age : Nat;
    gender : Text;
    houseNo : Text;
    street : Text;
    city : Text;
    state : Text;
    pinCode : Text;
    mobileNumber : Text;
    photoUrl : Text;
    familyGroupId : Text;
    isActive : Bool;
  };

  type VotingHistory = {
    id : Nat;
    voterId : Nat;
    electionName : Text;
    electionDate : Text;
    constituency : Text;
  };

  type Application = {
    id : Nat;
    referenceNumber : Text;
    fullName : Text;
    dateOfBirth : Text;
    gender : Text;
    aadhaarNumber : Text;
    houseNo : Text;
    street : Text;
    city : Text;
    state : Text;
    pinCode : Text;
    mobileNumber : Text;
    photoUrl : Text;
    status : Text;
    submittedAt : Int;
  };

  type VoterLookupResult = {
    voter : Voter;
    votingHistoryCount : Nat;
    eligibleFamilyMembers : Nat;
  };

  // ========== STATE ==========

  var nextVoterId : Nat = 1;
  var nextHistoryId : Nat = 1;
  var nextApplicationId : Nat = 1;

  let voters = Map.empty<Nat, Voter>();
  let votingHistories = Map.empty<Nat, VotingHistory>();
  let applications = Map.empty<Nat, Application>();

  // ========== SEED DATA ==========

  private func addVoterSeed(aadhaar : Text, name : Text, dob : Text, age : Nat, gender : Text, houseNo : Text, street : Text, city : Text, st : Text, pin : Text, mobile : Text, fgId : Text) {
    let voter : Voter = {
      id = nextVoterId;
      aadhaarNumber = aadhaar;
      fullName = name;
      dateOfBirth = dob;
      age = age;
      gender = gender;
      houseNo = houseNo;
      street = street;
      city = city;
      state = st;
      pinCode = pin;
      mobileNumber = mobile;
      photoUrl = "";
      familyGroupId = fgId;
      isActive = true;
    };
    voters.add(nextVoterId, voter);
    nextVoterId += 1;
  };

  private func addHistorySeed(voterId : Nat, electionName : Text, electionDate : Text, constituency : Text) {
    let history : VotingHistory = {
      id = nextHistoryId;
      voterId = voterId;
      electionName = electionName;
      electionDate = electionDate;
      constituency = constituency;
    };
    votingHistories.add(nextHistoryId, history);
    nextHistoryId += 1;
  };

  addVoterSeed("432156789012", "Rajesh Kumar Sharma", "1975-03-15", 51, "Male", "12", "MG Road", "Delhi", "Delhi", "110001", "9811234567", "FG001");
  addVoterSeed("432156789013", "Sunita Sharma", "1978-07-22", 47, "Female", "12", "MG Road", "Delhi", "Delhi", "110001", "9811234568", "FG001");
  addVoterSeed("543267890123", "Priya Patel", "1990-11-05", 34, "Female", "45", "Gandhi Nagar", "Ahmedabad", "Gujarat", "380001", "9925678901", "FG002");
  addVoterSeed("543267890124", "Amit Patel", "1988-04-18", 37, "Male", "45", "Gandhi Nagar", "Ahmedabad", "Gujarat", "380001", "9925678902", "FG002");
  addVoterSeed("654378901234", "Mohammed Ismail Khan", "1982-09-30", 43, "Male", "78", "Park Street", "Kolkata", "West Bengal", "700016", "9836789012", "FG003");
  addVoterSeed("654378901235", "Fatima Khan", "1985-01-14", 40, "Female", "78", "Park Street", "Kolkata", "West Bengal", "700016", "9836789013", "FG003");
  addVoterSeed("765489012345", "Anita Desai", "1995-06-28", 30, "Female", "23", "Linking Road", "Mumbai", "Maharashtra", "400050", "9920123456", "FG004");
  addVoterSeed("876590123456", "Suresh Reddy", "1968-12-10", 57, "Male", "56", "Jubilee Hills", "Hyderabad", "Telangana", "500033", "9848567890", "FG005");
  addVoterSeed("876590123457", "Lakshmi Reddy", "1970-08-25", 55, "Female", "56", "Jubilee Hills", "Hyderabad", "Telangana", "500033", "9848567891", "FG005");
  addVoterSeed("987601234567", "Vikram Singh", "2000-02-14", 25, "Male", "9", "Civil Lines", "Jaipur", "Rajasthan", "302006", "9785012345", "FG006");
  addVoterSeed("123456789012", "Deepika Nair", "1992-05-19", 33, "Female", "34", "Brigade Road", "Bengaluru", "Karnataka", "560025", "9845678901", "FG007");
  addVoterSeed("234567890123", "Arjun Nair", "1989-10-07", 36, "Male", "34", "Brigade Road", "Bengaluru", "Karnataka", "560025", "9845678902", "FG007");

  addHistorySeed(1, "General Election 2019", "2019-05-23", "Delhi North East");
  addHistorySeed(1, "Delhi Assembly Election 2020", "2020-02-08", "Mustafabad");
  addHistorySeed(1, "General Election 2024", "2024-05-25", "Delhi North East");
  addHistorySeed(2, "General Election 2019", "2019-05-23", "Delhi North East");
  addHistorySeed(2, "Delhi Assembly Election 2020", "2020-02-08", "Mustafabad");
  addHistorySeed(3, "Gujarat Assembly Election 2022", "2022-12-05", "Ahmedabad East");
  addHistorySeed(3, "General Election 2024", "2024-05-25", "Ahmedabad East");
  addHistorySeed(4, "General Election 2019", "2019-04-23", "Ahmedabad East");
  addHistorySeed(5, "West Bengal Assembly Election 2021", "2021-04-29", "Kolkata North");
  addHistorySeed(5, "General Election 2024", "2024-05-20", "Kolkata North");
  addHistorySeed(8, "General Election 2019", "2019-04-11", "Secunderabad");
  addHistorySeed(8, "Telangana Assembly Election 2023", "2023-11-30", "Jubilee Hills");
  addHistorySeed(11, "Karnataka Assembly Election 2023", "2023-05-10", "Bengaluru Central");
  addHistorySeed(11, "General Election 2024", "2024-04-26", "Bengaluru Central");

  // ========== HELPERS ==========

  private func generateReferenceNumber(id : Nat) : Text {
    "VID" # (2024000 + id).toText();
  };

  private func countVotingHistory(voterId : Nat) : Nat {
    var count = 0;
    for ((_, h) in votingHistories.entries()) {
      if (h.voterId == voterId) { count += 1 };
    };
    count;
  };

  private func countFamilyMembers(familyGroupId : Text, excludeVoterId : Nat) : Nat {
    var count = 0;
    for ((_, v) in voters.entries()) {
      if (v.familyGroupId == familyGroupId and v.id != excludeVoterId and v.isActive) {
        count += 1;
      };
    };
    count;
  };

  // ========== PUBLIC QUERIES ==========

  public query func lookupVoterByAadhaar(aadhaarNumber : Text) : async ?VoterLookupResult {
    for ((_, v) in voters.entries()) {
      if (v.aadhaarNumber == aadhaarNumber) {
        let historyCount = countVotingHistory(v.id);
        let familyCount = countFamilyMembers(v.familyGroupId, v.id);
        return ?{
          voter = v;
          votingHistoryCount = historyCount;
          eligibleFamilyMembers = familyCount;
        };
      };
    };
    null;
  };

  public query func getVotingHistory(voterId : Nat) : async [VotingHistory] {
    votingHistories.entries()
      .map(func((_, h) : (Nat, VotingHistory)) : VotingHistory { h })
      .filter(func(h : VotingHistory) : Bool { h.voterId == voterId })
      .toArray();
  };

  public query func getApplicationByReference(referenceNumber : Text) : async ?Application {
    for ((_, a) in applications.entries()) {
      if (a.referenceNumber == referenceNumber) {
        return ?a;
      };
    };
    null;
  };

  // ========== PUBLIC MUTATIONS ==========

  public shared func submitApplication(
    fullName : Text,
    dateOfBirth : Text,
    gender : Text,
    aadhaarNumber : Text,
    houseNo : Text,
    street : Text,
    city : Text,
    state : Text,
    pinCode : Text,
    mobileNumber : Text,
    photoUrl : Text
  ) : async Text {
    let refNum = generateReferenceNumber(nextApplicationId);
    let app : Application = {
      id = nextApplicationId;
      referenceNumber = refNum;
      fullName = fullName;
      dateOfBirth = dateOfBirth;
      gender = gender;
      aadhaarNumber = aadhaarNumber;
      houseNo = houseNo;
      street = street;
      city = city;
      state = state;
      pinCode = pinCode;
      mobileNumber = mobileNumber;
      photoUrl = photoUrl;
      status = "pending";
      submittedAt = Time.now();
    };
    applications.add(nextApplicationId, app);
    nextApplicationId += 1;
    refNum;
  };

  // ========== ADMIN QUERIES ==========

  public query ({ caller }) func getAllVoters() : async [Voter] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Admin only");
    };
    voters.entries()
      .map(func((_, v) : (Nat, Voter)) : Voter { v })
      .toArray();
  };

  public query ({ caller }) func getAllApplications() : async [Application] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Admin only");
    };
    applications.entries()
      .map(func((_, a) : (Nat, Application)) : Application { a })
      .toArray();
  };

  // ========== ADMIN MUTATIONS ==========

  public shared ({ caller }) func addVoter(
    aadhaarNumber : Text,
    fullName : Text,
    dateOfBirth : Text,
    age : Nat,
    gender : Text,
    houseNo : Text,
    street : Text,
    city : Text,
    state : Text,
    pinCode : Text,
    mobileNumber : Text,
    photoUrl : Text,
    familyGroupId : Text
  ) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Admin only");
    };
    let voter : Voter = {
      id = nextVoterId;
      aadhaarNumber = aadhaarNumber;
      fullName = fullName;
      dateOfBirth = dateOfBirth;
      age = age;
      gender = gender;
      houseNo = houseNo;
      street = street;
      city = city;
      state = state;
      pinCode = pinCode;
      mobileNumber = mobileNumber;
      photoUrl = photoUrl;
      familyGroupId = familyGroupId;
      isActive = true;
    };
    voters.add(nextVoterId, voter);
    let id = nextVoterId;
    nextVoterId += 1;
    id;
  };

  public shared ({ caller }) func updateVoter(
    id : Nat,
    aadhaarNumber : Text,
    fullName : Text,
    dateOfBirth : Text,
    age : Nat,
    gender : Text,
    houseNo : Text,
    street : Text,
    city : Text,
    state : Text,
    pinCode : Text,
    mobileNumber : Text,
    photoUrl : Text,
    familyGroupId : Text,
    isActive : Bool
  ) : async Bool {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Admin only");
    };
    switch (voters.get(id)) {
      case (null) { false };
      case (?_) {
        let updated : Voter = {
          id = id;
          aadhaarNumber = aadhaarNumber;
          fullName = fullName;
          dateOfBirth = dateOfBirth;
          age = age;
          gender = gender;
          houseNo = houseNo;
          street = street;
          city = city;
          state = state;
          pinCode = pinCode;
          mobileNumber = mobileNumber;
          photoUrl = photoUrl;
          familyGroupId = familyGroupId;
          isActive = isActive;
        };
        voters.add(id, updated);
        true;
      };
    };
  };

  public shared ({ caller }) func deleteVoter(id : Nat) : async Bool {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Admin only");
    };
    switch (voters.get(id)) {
      case (null) { false };
      case (?v) {
        let updated : Voter = {
          id = v.id;
          aadhaarNumber = v.aadhaarNumber;
          fullName = v.fullName;
          dateOfBirth = v.dateOfBirth;
          age = v.age;
          gender = v.gender;
          houseNo = v.houseNo;
          street = v.street;
          city = v.city;
          state = v.state;
          pinCode = v.pinCode;
          mobileNumber = v.mobileNumber;
          photoUrl = v.photoUrl;
          familyGroupId = v.familyGroupId;
          isActive = false;
        };
        voters.add(id, updated);
        true;
      };
    };
  };

  public shared ({ caller }) func approveApplication(applicationId : Nat) : async Bool {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Admin only");
    };
    switch (applications.get(applicationId)) {
      case (null) { false };
      case (?app) {
        let updated : Application = {
          id = app.id;
          referenceNumber = app.referenceNumber;
          fullName = app.fullName;
          dateOfBirth = app.dateOfBirth;
          gender = app.gender;
          aadhaarNumber = app.aadhaarNumber;
          houseNo = app.houseNo;
          street = app.street;
          city = app.city;
          state = app.state;
          pinCode = app.pinCode;
          mobileNumber = app.mobileNumber;
          photoUrl = app.photoUrl;
          status = "approved";
          submittedAt = app.submittedAt;
        };
        applications.add(applicationId, updated);
        let voter : Voter = {
          id = nextVoterId;
          aadhaarNumber = app.aadhaarNumber;
          fullName = app.fullName;
          dateOfBirth = app.dateOfBirth;
          age = 0;
          gender = app.gender;
          houseNo = app.houseNo;
          street = app.street;
          city = app.city;
          state = app.state;
          pinCode = app.pinCode;
          mobileNumber = app.mobileNumber;
          photoUrl = app.photoUrl;
          familyGroupId = "FG" # nextVoterId.toText();
          isActive = true;
        };
        voters.add(nextVoterId, voter);
        nextVoterId += 1;
        true;
      };
    };
  };

  public shared ({ caller }) func rejectApplication(applicationId : Nat) : async Bool {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Admin only");
    };
    switch (applications.get(applicationId)) {
      case (null) { false };
      case (?app) {
        let updated : Application = {
          id = app.id;
          referenceNumber = app.referenceNumber;
          fullName = app.fullName;
          dateOfBirth = app.dateOfBirth;
          gender = app.gender;
          aadhaarNumber = app.aadhaarNumber;
          houseNo = app.houseNo;
          street = app.street;
          city = app.city;
          state = app.state;
          pinCode = app.pinCode;
          mobileNumber = app.mobileNumber;
          photoUrl = app.photoUrl;
          status = "rejected";
          submittedAt = app.submittedAt;
        };
        applications.add(applicationId, updated);
        true;
      };
    };
  };

  public shared ({ caller }) func addVotingHistory(
    voterId : Nat,
    electionName : Text,
    electionDate : Text,
    constituency : Text
  ) : async Bool {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Admin only");
    };
    let history : VotingHistory = {
      id = nextHistoryId;
      voterId = voterId;
      electionName = electionName;
      electionDate = electionDate;
      constituency = constituency;
    };
    votingHistories.add(nextHistoryId, history);
    nextHistoryId += 1;
    true;
  };

};
