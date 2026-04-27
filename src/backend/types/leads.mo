import Common "common";

module {
  public type LeadStage = {
    #Prospect;
    #Qualified;
    #Negotiation;
    #ClosedWon;
    #ClosedLost;
  };

  public type Lead = {
    id : Text;
    name : Text;
    company : Text;
    email : Text;
    phone : Text;
    stage : LeadStage;
    ownerId : Common.UserId;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };
};
