import List "mo:core/List";
import UserTypes "../types/users";
import TaskTypes "../types/tasks";
import ActivityTypes "../types/activities";
import Common "../types/common";
import UsersLib "../lib/users";
import TasksLib "../lib/tasks";
import ActivitiesLib "../lib/activities";

mixin (
  users : List.List<UserTypes.User>,
  tasks : List.List<TaskTypes.Task>,
  activities : List.List<ActivityTypes.Activity>,
  taskCounter : { var value : Nat },
  activityCounter : { var value : Nat },
) {
  public shared ({ caller }) func createTask(
    title : Text,
    description : ?Text,
    dueDate : ?Common.Timestamp,
    priority : TaskTypes.Priority,
    assignedTo : Common.UserId,
    leadId : ?Text,
  ) : async Common.Result<TaskTypes.Task, Text> {
    let callerUser = UsersLib.requireRegistered(users, caller);
    let result = TasksLib.create(tasks, taskCounter, caller, title, description, dueDate, priority, assignedTo, leadId);
    switch (result) {
      case (#ok(task)) {
        ActivitiesLib.log(
          activities,
          activityCounter,
          caller,
          callerUser.name,
          "create",
          "task",
          task.id,
          task.title,
          null,
          null,
        );
      };
      case (#err(_)) {};
    };
    result;
  };

  public shared query ({ caller }) func getTasks() : async [TaskTypes.Task] {
    let callerUser = UsersLib.requireRegistered(users, caller);
    TasksLib.getAll(tasks, caller, callerUser.role);
  };

  public shared query ({ caller }) func getTaskById(id : Text) : async ?TaskTypes.Task {
    TasksLib.getById(tasks, id);
  };

  public shared ({ caller }) func updateTask(
    id : Text,
    title : ?Text,
    description : ?Text,
    dueDate : ?Common.Timestamp,
    priority : ?TaskTypes.Priority,
    assignedTo : ?Common.UserId,
    leadId : ?Text,
  ) : async Common.Result<TaskTypes.Task, Text> {
    let callerUser = UsersLib.requireRegistered(users, caller);
    let result = TasksLib.update(tasks, caller, callerUser.role, id, title, description, dueDate, priority, assignedTo, leadId);
    switch (result) {
      case (#ok(task)) {
        ActivitiesLib.log(
          activities,
          activityCounter,
          caller,
          callerUser.name,
          "update",
          "task",
          task.id,
          task.title,
          null,
          null,
        );
      };
      case (#err(_)) {};
    };
    result;
  };

  public shared ({ caller }) func updateTaskStatus(
    id : Text,
    status : TaskTypes.TaskStatus,
  ) : async Common.Result<TaskTypes.Task, Text> {
    let callerUser = UsersLib.requireRegistered(users, caller);
    let oldStatus = switch (TasksLib.getById(tasks, id)) {
      case (?t) { ?debug_show(t.status) };
      case null { null };
    };
    let result = TasksLib.updateStatus(tasks, caller, callerUser.role, id, status);
    switch (result) {
      case (#ok(task)) {
        ActivitiesLib.log(
          activities,
          activityCounter,
          caller,
          callerUser.name,
          "statusChange",
          "task",
          task.id,
          task.title,
          oldStatus,
          ?debug_show(status),
        );
      };
      case (#err(_)) {};
    };
    result;
  };

  public shared ({ caller }) func deleteTask(id : Text) : async Common.Result<(), Text> {
    let callerUser = UsersLib.requireRegistered(users, caller);
    let taskTitle = switch (TasksLib.getById(tasks, id)) {
      case (?t) { t.title };
      case null { id };
    };
    let result = TasksLib.delete(tasks, caller, callerUser.role, id);
    switch (result) {
      case (#ok(_)) {
        ActivitiesLib.log(
          activities,
          activityCounter,
          caller,
          callerUser.name,
          "delete",
          "task",
          id,
          taskTitle,
          null,
          null,
        );
      };
      case (#err(_)) {};
    };
    result;
  };
};
