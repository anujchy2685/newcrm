// ─── Enums ────────────────────────────────────────────────────────────────────

export type LeadStage =
  | "Prospect"
  | "Qualified"
  | "Negotiation"
  | "ClosedWon"
  | "ClosedLost";

export type Priority = "Low" | "Medium" | "High";

export type TaskStatus = "Open" | "InProgress" | "Completed";

export type Role = "Admin" | "SalesAgent";

// ─── Core Entities ────────────────────────────────────────────────────────────

export interface Lead {
  id: string;
  title: string;
  company: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  stage: LeadStage;
  value: number;
  notes?: string;
  assignedTo?: string;
  createdAt: bigint;
  updatedAt: bigint;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  dueDate?: bigint;
  leadId?: string;
  assignedTo?: string;
  createdBy: string;
  createdAt: bigint;
  updatedAt: bigint;
}

export interface User {
  id: string;
  principal: string;
  name: string;
  email?: string;
  role: Role;
  createdAt: bigint;
}

export interface Activity {
  id: string;
  action: string;
  entityType: "Lead" | "Task" | "User";
  entityId: string;
  entityName: string;
  actorId: string;
  actorName: string;
  timestamp: bigint;
  details?: string;
}

// ─── Input Types ──────────────────────────────────────────────────────────────

export interface CreateLeadInput {
  title: string;
  company: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  stage: LeadStage;
  value: number;
  notes?: string;
  assignedTo?: string;
}

export interface UpdateLeadInput extends Partial<CreateLeadInput> {
  id: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  dueDate?: bigint;
  leadId?: string;
  assignedTo?: string;
}

export interface UpdateTaskInput extends Partial<CreateTaskInput> {
  id: string;
}
