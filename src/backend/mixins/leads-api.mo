import List "mo:core/List";
import UserTypes "../types/users";
import LeadTypes "../types/leads";
import ActivityTypes "../types/activities";
import Common "../types/common";
import UsersLib "../lib/users";
import LeadsLib "../lib/leads";
import ActivitiesLib "../lib/activities";

mixin (
  users : List.List<UserTypes.User>,
  leads : List.List<LeadTypes.Lead>,
  activities : List.List<ActivityTypes.Activity>,
  leadCounter : { var value : Nat },
  activityCounter : { var value : Nat },
) {
  public shared ({ caller }) func createLead(
    name : Text,
    company : Text,
    email : Text,
    phone : Text,
    stage : LeadTypes.LeadStage,
  ) : async Common.Result<LeadTypes.Lead, Text> {
    let callerUser = UsersLib.requireRegistered(users, caller);
    let result = LeadsLib.create(leads, leadCounter, caller, name, company, email, phone, stage);
    switch (result) {
      case (#ok(lead)) {
        ActivitiesLib.log(
          activities,
          activityCounter,
          caller,
          callerUser.name,
          "create",
          "lead",
          lead.id,
          lead.name,
          null,
          null,
        );
      };
      case (#err(_)) {};
    };
    result;
  };

  public shared query ({ caller }) func getLeads() : async [LeadTypes.Lead] {
    let callerUser = UsersLib.requireRegistered(users, caller);
    LeadsLib.getAll(leads, caller, callerUser.role);
  };

  public shared query ({ caller }) func getLeadById(id : Text) : async ?LeadTypes.Lead {
    LeadsLib.getById(leads, id);
  };

  public shared ({ caller }) func updateLead(
    id : Text,
    name : ?Text,
    company : ?Text,
    email : ?Text,
    phone : ?Text,
    stage : ?LeadTypes.LeadStage,
  ) : async Common.Result<LeadTypes.Lead, Text> {
    let callerUser = UsersLib.requireRegistered(users, caller);
    // Capture old stage for logging
    let oldStage = switch (LeadsLib.getById(leads, id)) {
      case (?l) { ?debug_show(l.stage) };
      case null { null };
    };
    let result = LeadsLib.update(leads, caller, callerUser.role, id, name, company, email, phone, stage);
    switch (result) {
      case (#ok(lead)) {
        let newStage = switch (stage) { case (?s) ?debug_show(s); case null null };
        ActivitiesLib.log(
          activities,
          activityCounter,
          caller,
          callerUser.name,
          "update",
          "lead",
          lead.id,
          lead.name,
          oldStage,
          newStage,
        );
      };
      case (#err(_)) {};
    };
    result;
  };

  public shared ({ caller }) func updateLeadStage(
    id : Text,
    stage : LeadTypes.LeadStage,
  ) : async Common.Result<LeadTypes.Lead, Text> {
    let callerUser = UsersLib.requireRegistered(users, caller);
    let oldStage = switch (LeadsLib.getById(leads, id)) {
      case (?l) { ?debug_show(l.stage) };
      case null { null };
    };
    let result = LeadsLib.updateStage(leads, caller, callerUser.role, id, stage);
    switch (result) {
      case (#ok(lead)) {
        ActivitiesLib.log(
          activities,
          activityCounter,
          caller,
          callerUser.name,
          "stageChange",
          "lead",
          lead.id,
          lead.name,
          oldStage,
          ?debug_show(stage),
        );
      };
      case (#err(_)) {};
    };
    result;
  };

  public shared ({ caller }) func deleteLead(id : Text) : async Common.Result<(), Text> {
    let callerUser = UsersLib.requireRegistered(users, caller);
    let leadName = switch (LeadsLib.getById(leads, id)) {
      case (?l) { l.name };
      case null { id };
    };
    let result = LeadsLib.delete(leads, caller, callerUser.role, id);
    switch (result) {
      case (#ok(_)) {
        ActivitiesLib.log(
          activities,
          activityCounter,
          caller,
          callerUser.name,
          "delete",
          "lead",
          id,
          leadName,
          null,
          null,
        );
      };
      case (#err(_)) {};
    };
    result;
  };
};
