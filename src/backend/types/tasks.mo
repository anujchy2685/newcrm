import Common "common";

module {
  public type Priority = { #Low; #Medium; #High };
  public type TaskStatus = { #Open; #InProgress; #Completed };

  public type Task = {
    id : Text;
    title : Text;
    description : ?Text;
    dueDate : ?Common.Timestamp;
    priority : Priority;
    status : TaskStatus;
    assignedTo : Common.UserId;
    leadId : ?Text;
    createdBy : Common.UserId;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };
};
