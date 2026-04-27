import List "mo:core/List";
import UserTypes "types/users";
import LeadTypes "types/leads";
import TaskTypes "types/tasks";
import ActivityTypes "types/activities";
import UsersApi "mixins/users-api";
import LeadsApi "mixins/leads-api";
import TasksApi "mixins/tasks-api";
import ActivitiesApi "mixins/activities-api";

actor {
  let users = List.empty<UserTypes.User>();
  let leads = List.empty<LeadTypes.Lead>();
  let tasks = List.empty<TaskTypes.Task>();
  let activities = List.empty<ActivityTypes.Activity>();

  var leadCounter = { var value : Nat = 0 };
  var taskCounter = { var value : Nat = 0 };
  var activityCounter = { var value : Nat = 0 };

  include UsersApi(users, activities, activityCounter);
  include LeadsApi(users, leads, activities, leadCounter, activityCounter);
  include TasksApi(users, tasks, activities, taskCounter, activityCounter);
  include ActivitiesApi(users, activities);
};
