import Common "common";

module {
  public type Role = { #Admin; #SalesAgent };

  public type User = {
    id : Common.UserId;
    name : Text;
    role : Role;
    createdAt : Common.Timestamp;
  };
};
