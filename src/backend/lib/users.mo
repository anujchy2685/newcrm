import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Common "../types/common";
import UserTypes "../types/users";

module {
  public type User = UserTypes.User;
  public type Role = UserTypes.Role;

  public func register(
    users : List.List<User>,
    callerId : Common.UserId,
    name : Text,
  ) : Common.Result<User, Text> {
    // Reject anonymous callers
    if (callerId.isAnonymous()) {
      return #err("Anonymous callers cannot register");
    };
    // Check if already registered
    switch (users.find(func(u : User) : Bool { Principal.equal(u.id, callerId) })) {
      case (?_) { return #err("User already registered") };
      case null {};
    };
    // First user gets Admin, subsequent get SalesAgent
    let role : Role = if (users.size() == 0) { #Admin } else { #SalesAgent };
    let user : User = {
      id = callerId;
      name;
      role;
      createdAt = Time.now();
    };
    users.add(user);
    #ok(user);
  };

  public func getById(
    users : List.List<User>,
    id : Common.UserId,
  ) : ?User {
    users.find(func(u : User) : Bool { Principal.equal(u.id, id) });
  };

  public func getAll(users : List.List<User>) : [User] {
    users.toArray();
  };

  public func updateRole(
    users : List.List<User>,
    callerId : Common.UserId,
    targetId : Common.UserId,
    role : Text,
  ) : Common.Result<User, Text> {
    // Verify caller is Admin
    switch (users.find(func(u : User) : Bool { Principal.equal(u.id, callerId) })) {
      case null { return #err("Caller is not registered") };
      case (?caller) {
        if (caller.role != #Admin) {
          return #err("Only admins can update roles");
        };
      };
    };
    let newRole : Role = switch (role) {
      case "Admin" { #Admin };
      case "SalesAgent" { #SalesAgent };
      case _ { return #err("Invalid role. Use 'Admin' or 'SalesAgent'") };
    };
    var updated : ?User = null;
    users.mapInPlace(func(u : User) : User {
      if (Principal.equal(u.id, targetId)) {
        let u2 : User = { u with role = newRole };
        updated := ?u2;
        u2;
      } else { u };
    });
    switch (updated) {
      case null { #err("Target user not found") };
      case (?u) { #ok(u) };
    };
  };

  public func isAdmin(users : List.List<User>, id : Common.UserId) : Bool {
    switch (users.find(func(u : User) : Bool { Principal.equal(u.id, id) })) {
      case (?u) { u.role == #Admin };
      case null { false };
    };
  };

  public func requireRegistered(users : List.List<User>, id : Common.UserId) : User {
    switch (users.find(func(u : User) : Bool { Principal.equal(u.id, id) })) {
      case (?u) { u };
      case null { Runtime.trap("User not registered") };
    };
  };
};
