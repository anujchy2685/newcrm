import List "mo:core/List";
import UserTypes "../types/users";
import ActivityTypes "../types/activities";
import Common "../types/common";
import UsersLib "../lib/users";
import ActivitiesLib "../lib/activities";

mixin (
  users : List.List<UserTypes.User>,
  activities : List.List<ActivityTypes.Activity>,
) {
  public shared query ({ caller }) func getRecentActivity(limit : Nat) : async [ActivityTypes.Activity] {
    let _ = UsersLib.requireRegistered(users, caller);
    ActivitiesLib.getRecent(activities, limit);
  };

  public shared query ({ caller }) func getAllActivity(
    actorId : ?Common.UserId,
    actionType : ?Text,
  ) : async [ActivityTypes.Activity] {
    if (not UsersLib.isAdmin(users, caller)) {
      return [];
    };
    ActivitiesLib.getAll(activities, actorId, actionType);
  };
};
