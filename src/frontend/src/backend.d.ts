import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export type Result_2 = {
    __kind__: "ok";
    ok: Lead;
} | {
    __kind__: "err";
    err: string;
};
export interface User {
    id: UserId;
    name: string;
    createdAt: Timestamp;
    role: Role;
}
export interface Task {
    id: string;
    status: TaskStatus;
    title: string;
    assignedTo: UserId;
    createdAt: Timestamp;
    createdBy: UserId;
    dueDate?: Timestamp;
    description?: string;
    updatedAt: Timestamp;
    leadId?: string;
    priority: Priority;
}
export type Result_1 = {
    __kind__: "ok";
    ok: Task;
} | {
    __kind__: "err";
    err: string;
};
export interface Lead {
    id: string;
    ownerId: UserId;
    name: string;
    createdAt: Timestamp;
    email: string;
    updatedAt: Timestamp;
    company: string;
    stage: LeadStage;
    phone: string;
}
export type UserId = Principal;
export interface Activity {
    id: string;
    oldValue?: string;
    actorName: string;
    newValue?: string;
    actionType: string;
    actorId: UserId;
    targetName: string;
    timestamp: Timestamp;
    targetType: string;
    targetId: string;
}
export type Result = {
    __kind__: "ok";
    ok: User;
} | {
    __kind__: "err";
    err: string;
};
export type Result_3 = {
    __kind__: "ok";
    ok: null;
} | {
    __kind__: "err";
    err: string;
};
export enum LeadStage {
    Prospect = "Prospect",
    Qualified = "Qualified",
    ClosedWon = "ClosedWon",
    Negotiation = "Negotiation",
    ClosedLost = "ClosedLost"
}
export enum Priority {
    Low = "Low",
    High = "High",
    Medium = "Medium"
}
export enum Role {
    SalesAgent = "SalesAgent",
    Admin = "Admin"
}
export enum TaskStatus {
    Open = "Open",
    InProgress = "InProgress",
    Completed = "Completed"
}
export interface backendInterface {
    createLead(name: string, company: string, email: string, phone: string, stage: LeadStage): Promise<Result_2>;
    createTask(title: string, description: string | null, dueDate: Timestamp | null, priority: Priority, assignedTo: UserId, leadId: string | null): Promise<Result_1>;
    deleteLead(id: string): Promise<Result_3>;
    deleteTask(id: string): Promise<Result_3>;
    getAllActivity(actorId: UserId | null, actionType: string | null): Promise<Array<Activity>>;
    getAllUsers(): Promise<Array<User>>;
    getLeadById(id: string): Promise<Lead | null>;
    getLeads(): Promise<Array<Lead>>;
    getMe(): Promise<User | null>;
    getRecentActivity(limit: bigint): Promise<Array<Activity>>;
    getTaskById(id: string): Promise<Task | null>;
    getTasks(): Promise<Array<Task>>;
    registerUser(name: string): Promise<Result>;
    updateLead(id: string, name: string | null, company: string | null, email: string | null, phone: string | null, stage: LeadStage | null): Promise<Result_2>;
    updateLeadStage(id: string, stage: LeadStage): Promise<Result_2>;
    updateTask(id: string, title: string | null, description: string | null, dueDate: Timestamp | null, priority: Priority | null, assignedTo: UserId | null, leadId: string | null): Promise<Result_1>;
    updateTaskStatus(id: string, status: TaskStatus): Promise<Result_1>;
    updateUserRole(userId: UserId, role: string): Promise<Result>;
}
