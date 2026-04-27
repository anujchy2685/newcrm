import List "mo:core/List";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Principal "mo:core/Principal";
import Common "../types/common";
import TaskTypes "../types/tasks";
import UserTypes "../types/users";

module {
  public type Task = TaskTypes.Task;
  public type Priority = TaskTypes.Priority;
  public type TaskStatus = TaskTypes.TaskStatus;

  func makeId(counter : { var value : Nat }) : Text {
    counter.value += 1;
    "task-" # counter.value.toText() # "-" # Time.now().toText();
  };

  func canModify(task : Task, callerId : Common.UserId, callerRole : UserTypes.Role) : Bool {
    callerRole == #Admin
      or Principal.equal(task.createdBy, callerId)
      or Principal.equal(task.assignedTo, callerId);
  };

  public func create(
    tasks : List.List<Task>,
    counter : { var value : Nat },
    callerId : Common.UserId,
    title : Text,
    description : ?Text,
    dueDate : ?Common.Timestamp,
    priority : Priority,
    assignedTo : Common.UserId,
    leadId : ?Text,
  ) : Common.Result<Task, Text> {
    let now = Time.now();
    let task : Task = {
      id = makeId(counter);
      title;
      description;
      dueDate;
      priority;
      status = #Open;
      assignedTo;
      leadId;
      createdBy = callerId;
      createdAt = now;
      updatedAt = now;
    };
    tasks.add(task);
    #ok(task);
  };

  public func getAll(
    tasks : List.List<Task>,
    callerId : Common.UserId,
    callerRole : UserTypes.Role,
  ) : [Task] {
    if (callerRole == #Admin) {
      tasks.toArray();
    } else {
      tasks.filter(func(t : Task) : Bool { Principal.equal(t.assignedTo, callerId) }).toArray();
    };
  };

  public func getById(tasks : List.List<Task>, id : Text) : ?Task {
    tasks.find(func(t : Task) : Bool { t.id == id });
  };

  public func update(
    tasks : List.List<Task>,
    callerId : Common.UserId,
    callerRole : UserTypes.Role,
    id : Text,
    title : ?Text,
    description : ?Text,
    dueDate : ?Common.Timestamp,
    priority : ?Priority,
    assignedTo : ?Common.UserId,
    leadId : ?Text,
  ) : Common.Result<Task, Text> {
    switch (tasks.find(func(t : Task) : Bool { t.id == id })) {
      case null { #err("Task not found") };
      case (?existing) {
        if (not canModify(existing, callerId, callerRole)) {
          return #err("Not authorized to update this task");
        };
        let updated : Task = {
          existing with
          title = switch (title) { case (?t) t; case null existing.title };
          description = switch (description) { case (?d) ?d; case null existing.description };
          dueDate = switch (dueDate) { case (?d) ?d; case null existing.dueDate };
          priority = switch (priority) { case (?p) p; case null existing.priority };
          assignedTo = switch (assignedTo) { case (?a) a; case null existing.assignedTo };
          leadId = switch (leadId) { case (?l) ?l; case null existing.leadId };
          updatedAt = Time.now();
        };
        tasks.mapInPlace(func(t : Task) : Task {
          if (t.id == id) { updated } else { t };
        });
        #ok(updated);
      };
    };
  };

  public func updateStatus(
    tasks : List.List<Task>,
    callerId : Common.UserId,
    callerRole : UserTypes.Role,
    id : Text,
    status : TaskStatus,
  ) : Common.Result<Task, Text> {
    switch (tasks.find(func(t : Task) : Bool { t.id == id })) {
      case null { #err("Task not found") };
      case (?existing) {
        if (not canModify(existing, callerId, callerRole)) {
          return #err("Not authorized to update this task");
        };
        let updated : Task = { existing with status; updatedAt = Time.now() };
        tasks.mapInPlace(func(t : Task) : Task {
          if (t.id == id) { updated } else { t };
        });
        #ok(updated);
      };
    };
  };

  public func delete(
    tasks : List.List<Task>,
    callerId : Common.UserId,
    callerRole : UserTypes.Role,
    id : Text,
  ) : Common.Result<(), Text> {
    switch (tasks.find(func(t : Task) : Bool { t.id == id })) {
      case null { #err("Task not found") };
      case (?existing) {
        if (not canModify(existing, callerId, callerRole)) {
          return #err("Not authorized to delete this task");
        };
        let filtered = tasks.filter(func(t : Task) : Bool { t.id != id });
        tasks.clear();
        tasks.append(filtered);
        #ok(());
      };
    };
  };
};
