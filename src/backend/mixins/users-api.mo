import List "mo:core/List";
import UserTypes "../types/users";
import ActivityTypes "../types/activities";
import Common "../types/common";
import UsersLib "../lib/users";
import ActivitiesLib "../lib/activities";

mixin (
  users : List.List<UserTypes.User>,
  activities : List.List<ActivityTypes.Activity>,
  activityCounter : { var value : Nat },
) {
  public shared ({ caller }) func registerUser(name : Text) : async Common.Result<UserTypes.User, Text> {
    let result = UsersLib.register(users, caller, name);
    switch (result) {
      case (#ok(user)) {
        ActivitiesLib.log(
          activities,
          activityCounter,
          caller,
          name,
          "register",
          "user",
          user.id.toText(),
          name,
          null,
          null,
        );
      };
      case (#err(_)) {};
    };
    result;
  };

  public shared query ({ caller }) func getMe() : async ?UserTypes.User {
    UsersLib.getById(users, caller);
  };

  public shared query ({ caller }) func getAllUsers() : async [UserTypes.User] {
    if (not UsersLib.isAdmin(users, caller)) {
      return [];
    };
    UsersLib.getAll(users);
  };

  public shared ({ caller }) func updateUserRole(
    userId : Common.UserId,
    role : Text,
  ) : async Common.Result<UserTypes.User, Text> {
    let result = UsersLib.updateRole(users, caller, userId, role);
    switch (result) {
      case (#ok(user)) {
        let callerUser = UsersLib.requireRegistered(users, caller);
        ActivitiesLib.log(
          activities,
          activityCounter,
          caller,
          callerUser.name,
          "updateRole",
          "user",
          user.id.toText(),
          user.name,
          null,
          ?role,
        );
      };
      case (#err(_)) {};
    };
    result;
  };
};
