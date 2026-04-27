import List "mo:core/List";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Principal "mo:core/Principal";
import Common "../types/common";
import ActivityTypes "../types/activities";

module {
  public type Activity = ActivityTypes.Activity;

  public func log(
    activities : List.List<Activity>,
    counter : { var value : Nat },
    actorId : Common.UserId,
    actorName : Text,
    actionType : Text,
    targetType : Text,
    targetId : Text,
    targetName : Text,
    oldValue : ?Text,
    newValue : ?Text,
  ) : () {
    counter.value += 1;
    let activity : Activity = {
      id = "act-" # counter.value.toText() # "-" # Time.now().toText();
      actionType;
      targetType;
      targetId;
      targetName;
      actorId;
      actorName;
      timestamp = Time.now();
      oldValue;
      newValue;
    };
    activities.add(activity);
  };

  public func getRecent(activities : List.List<Activity>, limit : Nat) : [Activity] {
    let sorted = activities.sort(func(a : Activity, b : Activity) : Order.Order {
      Int.compare(b.timestamp, a.timestamp)
    });
    sorted.sliceToArray(0, limit);
  };

  public func getAll(
    activities : List.List<Activity>,
    actorId : ?Common.UserId,
    actionType : ?Text,
  ) : [Activity] {
    let filtered = activities.filter(func(a : Activity) : Bool {
      let matchesActor = switch (actorId) {
        case (?id) { Principal.equal(a.actorId, id) };
        case null { true };
      };
      let matchesAction = switch (actionType) {
        case (?t) { a.actionType == t };
        case null { true };
      };
      matchesActor and matchesAction
    });
    // Sort by timestamp desc
    filtered.sort(func(a : Activity, b : Activity) : Order.Order {
      Int.compare(b.timestamp, a.timestamp)
    }).toArray();
  };
};
