import List "mo:core/List";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Principal "mo:core/Principal";
import Common "../types/common";
import LeadTypes "../types/leads";
import UserTypes "../types/users";

module {
  public type Lead = LeadTypes.Lead;
  public type LeadStage = LeadTypes.LeadStage;

  func makeId(counter : { var value : Nat }) : Text {
    counter.value += 1;
    "lead-" # counter.value.toText() # "-" # Time.now().toText();
  };

  func canModify(lead : Lead, callerId : Common.UserId, callerRole : UserTypes.Role) : Bool {
    callerRole == #Admin or Principal.equal(lead.ownerId, callerId);
  };

  public func create(
    leads : List.List<Lead>,
    counter : { var value : Nat },
    callerId : Common.UserId,
    name : Text,
    company : Text,
    email : Text,
    phone : Text,
    stage : LeadStage,
  ) : Common.Result<Lead, Text> {
    let now = Time.now();
    let lead : Lead = {
      id = makeId(counter);
      name;
      company;
      email;
      phone;
      stage;
      ownerId = callerId;
      createdAt = now;
      updatedAt = now;
    };
    leads.add(lead);
    #ok(lead);
  };

  public func getAll(
    leads : List.List<Lead>,
    callerId : Common.UserId,
    callerRole : UserTypes.Role,
  ) : [Lead] {
    if (callerRole == #Admin) {
      leads.toArray();
    } else {
      leads.filter(func(l : Lead) : Bool { Principal.equal(l.ownerId, callerId) }).toArray();
    };
  };

  public func getById(leads : List.List<Lead>, id : Text) : ?Lead {
    leads.find(func(l : Lead) : Bool { l.id == id });
  };

  public func update(
    leads : List.List<Lead>,
    callerId : Common.UserId,
    callerRole : UserTypes.Role,
    id : Text,
    name : ?Text,
    company : ?Text,
    email : ?Text,
    phone : ?Text,
    stage : ?LeadStage,
  ) : Common.Result<Lead, Text> {
    switch (leads.find(func(l : Lead) : Bool { l.id == id })) {
      case null { #err("Lead not found") };
      case (?existing) {
        if (not canModify(existing, callerId, callerRole)) {
          return #err("Not authorized to update this lead");
        };
        let updated : Lead = {
          existing with
          name = switch (name) { case (?n) n; case null existing.name };
          company = switch (company) { case (?c) c; case null existing.company };
          email = switch (email) { case (?e) e; case null existing.email };
          phone = switch (phone) { case (?p) p; case null existing.phone };
          stage = switch (stage) { case (?s) s; case null existing.stage };
          updatedAt = Time.now();
        };
        leads.mapInPlace(func(l : Lead) : Lead {
          if (l.id == id) { updated } else { l };
        });
        #ok(updated);
      };
    };
  };

  public func updateStage(
    leads : List.List<Lead>,
    callerId : Common.UserId,
    callerRole : UserTypes.Role,
    id : Text,
    stage : LeadStage,
  ) : Common.Result<Lead, Text> {
    switch (leads.find(func(l : Lead) : Bool { l.id == id })) {
      case null { #err("Lead not found") };
      case (?existing) {
        if (not canModify(existing, callerId, callerRole)) {
          return #err("Not authorized to update this lead");
        };
        let updated : Lead = { existing with stage; updatedAt = Time.now() };
        leads.mapInPlace(func(l : Lead) : Lead {
          if (l.id == id) { updated } else { l };
        });
        #ok(updated);
      };
    };
  };

  public func delete(
    leads : List.List<Lead>,
    callerId : Common.UserId,
    callerRole : UserTypes.Role,
    id : Text,
  ) : Common.Result<(), Text> {
    switch (leads.find(func(l : Lead) : Bool { l.id == id })) {
      case null { #err("Lead not found") };
      case (?existing) {
        if (not canModify(existing, callerId, callerRole)) {
          return #err("Not authorized to delete this lead");
        };
        let filtered = leads.filter(func(l : Lead) : Bool { l.id != id });
        leads.clear();
        leads.append(filtered);
        #ok(());
      };
    };
  };
};
