import Common "common";

module {
  public type Activity = {
    id : Text;
    actionType : Text;
    targetType : Text;
    targetId : Text;
    targetName : Text;
    actorId : Common.UserId;
    actorName : Text;
    timestamp : Common.Timestamp;
    oldValue : ?Text;
    newValue : ?Text;
  };
};
