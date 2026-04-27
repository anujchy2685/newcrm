import type {
  Activity,
  CreateLeadInput,
  CreateTaskInput,
  Lead,
  Task,
  TaskStatus,
  UpdateLeadInput,
  UpdateTaskInput,
  User,
} from "@/types/crm";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ─── Seed data ────────────────────────────────────────────────────────────────

const now = BigInt(Date.now()) * BigInt(1_000_000);
const day = BigInt(86400) * BigInt(1_000_000_000);

const seedLeads: Lead[] = [
  {
    id: "l1",
    title: "Enterprise SaaS Deal",
    company: "Acme Corp",
    contactName: "Jane Smith",
    contactEmail: "jane@acme.com",
    contactPhone: "+1 555-0101",
    stage: "Qualified",
    value: 48000,
    notes: "High-priority enterprise account",
    assignedTo: "u1",
    createdAt: now - day * BigInt(5),
    updatedAt: now - day,
  },
  {
    id: "l2",
    title: "Mid-Market Expansion",
    company: "GlobalTech",
    contactName: "Mark Reyes",
    contactEmail: "mark@globaltech.io",
    stage: "Negotiation",
    value: 22500,
    assignedTo: "u2",
    createdAt: now - day * BigInt(3),
    updatedAt: now,
  },
  {
    id: "l3",
    title: "Startup Onboarding",
    company: "Launchpad Inc",
    contactName: "Sara Kim",
    contactEmail: "sara@launchpad.co",
    stage: "Prospect",
    value: 8000,
    createdAt: now - day * BigInt(2),
    updatedAt: now - day,
  },
  {
    id: "l4",
    title: "Healthcare Platform",
    company: "MediCore",
    contactName: "Dr. Chen",
    contactEmail: "chen@medicore.com",
    stage: "ClosedWon",
    value: 65000,
    assignedTo: "u1",
    createdAt: now - day * BigInt(10),
    updatedAt: now - day * BigInt(2),
  },
  {
    id: "l5",
    title: "Retail Analytics Suite",
    company: "ShopRight",
    contactName: "Tom Nguyen",
    contactEmail: "tom@shopright.com",
    stage: "ClosedLost",
    value: 15000,
    createdAt: now - day * BigInt(7),
    updatedAt: now - day * BigInt(4),
  },
  {
    id: "l6",
    title: "Finance Compliance Tool",
    company: "CapitalEdge",
    contactName: "Lisa Park",
    contactEmail: "lisa@capitaledge.com",
    stage: "Qualified",
    value: 34000,
    assignedTo: "u2",
    createdAt: now - day,
    updatedAt: now,
  },
];

const seedTasks: Task[] = [
  {
    id: "t1",
    title: "Send proposal to Acme Corp",
    status: "Open",
    priority: "High",
    leadId: "l1",
    assignedTo: "u1",
    createdBy: "u1",
    dueDate: now + day * BigInt(2),
    createdAt: now - day,
    updatedAt: now,
  },
  {
    id: "t2",
    title: "Follow up call with GlobalTech",
    status: "InProgress",
    priority: "High",
    leadId: "l2",
    assignedTo: "u2",
    createdBy: "u1",
    dueDate: now + day,
    createdAt: now - day * BigInt(2),
    updatedAt: now,
  },
  {
    id: "t3",
    title: "Prepare demo environment",
    status: "Open",
    priority: "Medium",
    leadId: "l3",
    assignedTo: "u1",
    createdBy: "u2",
    dueDate: now + day * BigInt(3),
    createdAt: now - day,
    updatedAt: now,
  },
  {
    id: "t4",
    title: "Contract review with legal",
    status: "Completed",
    priority: "High",
    leadId: "l4",
    createdBy: "u1",
    dueDate: now - day,
    createdAt: now - day * BigInt(5),
    updatedAt: now - day,
  },
  {
    id: "t5",
    title: "Update CRM with meeting notes",
    status: "Open",
    priority: "Low",
    createdBy: "u2",
    dueDate: now + day * BigInt(5),
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "t6",
    title: "Quarterly pipeline review",
    status: "InProgress",
    priority: "Medium",
    assignedTo: "u1",
    createdBy: "u1",
    dueDate: now + day * BigInt(4),
    createdAt: now - day * BigInt(3),
    updatedAt: now,
  },
];

const seedUsers: User[] = [
  {
    id: "u1",
    principal: "admin-principal",
    name: "Alex Johnson",
    email: "alex@company.com",
    role: "Admin",
    createdAt: now - day * BigInt(30),
  },
  {
    id: "u2",
    principal: "agent-principal",
    name: "Maria Garcia",
    email: "maria@company.com",
    role: "SalesAgent",
    createdAt: now - day * BigInt(20),
  },
  {
    id: "u3",
    principal: "agent2-principal",
    name: "David Chen",
    email: "david@company.com",
    role: "SalesAgent",
    createdAt: now - day * BigInt(15),
  },
];

const seedActivity: Activity[] = [
  {
    id: "a1",
    action: "Created",
    entityType: "Lead",
    entityId: "l1",
    entityName: "Enterprise SaaS Deal",
    actorId: "u1",
    actorName: "Alex Johnson",
    timestamp: now - day * BigInt(5),
    details: "New lead created for Acme Corp",
  },
  {
    id: "a2",
    action: "Stage Updated",
    entityType: "Lead",
    entityId: "l2",
    entityName: "Mid-Market Expansion",
    actorId: "u2",
    actorName: "Maria Garcia",
    timestamp: now - day * BigInt(2),
    details: "Stage changed to Negotiation",
  },
  {
    id: "a3",
    action: "Task Completed",
    entityType: "Task",
    entityId: "t4",
    entityName: "Contract review with legal",
    actorId: "u1",
    actorName: "Alex Johnson",
    timestamp: now - day,
    details: "Task marked as completed",
  },
  {
    id: "a4",
    action: "Created",
    entityType: "Lead",
    entityId: "l6",
    entityName: "Finance Compliance Tool",
    actorId: "u2",
    actorName: "Maria Garcia",
    timestamp: now - day,
    details: "New lead for CapitalEdge",
  },
  {
    id: "a5",
    action: "Lead Won",
    entityType: "Lead",
    entityId: "l4",
    entityName: "Healthcare Platform",
    actorId: "u1",
    actorName: "Alex Johnson",
    timestamp: now - day * BigInt(2),
    details: "Deal closed — $65,000",
  },
  {
    id: "a6",
    action: "Assigned",
    entityType: "Task",
    entityId: "t2",
    entityName: "Follow up call with GlobalTech",
    actorId: "u1",
    actorName: "Alex Johnson",
    timestamp: now - day * BigInt(2),
    details: "Task assigned to Maria Garcia",
  },
  {
    id: "a7",
    action: "Updated",
    entityType: "Lead",
    entityId: "l1",
    entityName: "Enterprise SaaS Deal",
    actorId: "u1",
    actorName: "Alex Johnson",
    timestamp: now - day,
    details: "Contact phone added",
  },
  {
    id: "a8",
    action: "Created",
    entityType: "Task",
    entityId: "t5",
    entityName: "Update CRM with meeting notes",
    actorId: "u2",
    actorName: "Maria Garcia",
    timestamp: now,
    details: "New task created",
  },
];

// ─── In-memory store (replace with actor calls) ───────────────────────────────

let _leads = [...seedLeads];
let _tasks = [...seedTasks];
let _users = [...seedUsers];
let _activity = [...seedActivity];

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

// ─── Leads ────────────────────────────────────────────────────────────────────

export function useLeads() {
  return useQuery<Lead[]>({
    queryKey: ["leads"],
    queryFn: async () => [..._leads],
    staleTime: 30_000,
  });
}

export function useLead(id: string) {
  return useQuery<Lead | undefined>({
    queryKey: ["leads", id],
    queryFn: async () => _leads.find((l) => l.id === id),
    enabled: !!id,
  });
}

// ─── Tasks ────────────────────────────────────────────────────────────────────

export function useTasks() {
  return useQuery<Task[]>({
    queryKey: ["tasks"],
    queryFn: async () => [..._tasks],
    staleTime: 30_000,
  });
}

export function useTask(id: string) {
  return useQuery<Task | undefined>({
    queryKey: ["tasks", id],
    queryFn: async () => _tasks.find((t) => t.id === id),
    enabled: !!id,
  });
}

// ─── Users ────────────────────────────────────────────────────────────────────

export function useUsers() {
  return useQuery<User[]>({
    queryKey: ["users"],
    queryFn: async () => [..._users],
    staleTime: 60_000,
  });
}

// ─── User Mutations ───────────────────────────────────────────────────────────

export function useUpdateUserRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      role,
    }: { id: string; role: User["role"] }): Promise<User> => {
      const idx = _users.findIndex((u) => u.id === id);
      if (idx === -1) throw new Error("User not found");
      const updated: User = { ..._users[idx], role };
      _users = _users.map((u) => (u.id === id ? updated : u));
      _activity = [
        {
          id: uid(),
          action: "Role Updated",
          entityType: "User",
          entityId: id,
          entityName: updated.name,
          actorId: "me",
          actorName: "You",
          timestamp: BigInt(Date.now()) * BigInt(1_000_000),
          details: `Role changed to ${role === "Admin" ? "Admin" : "Sales Agent"}`,
        },
        ..._activity,
      ];
      return updated;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["users"] });
      qc.invalidateQueries({ queryKey: ["activity"] });
    },
  });
}

// ─── Activity ─────────────────────────────────────────────────────────────────

export function useActivity(limit = 20) {
  return useQuery<Activity[]>({
    queryKey: ["activity", limit],
    queryFn: async () =>
      [..._activity]
        .sort((a, b) => Number(b.timestamp - a.timestamp))
        .slice(0, limit),
    staleTime: 15_000,
  });
}

// ─── Lead Mutations ───────────────────────────────────────────────────────────

export function useCreateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateLeadInput): Promise<Lead> => {
      const lead: Lead = {
        ...input,
        id: uid(),
        createdAt: BigInt(Date.now()) * BigInt(1_000_000),
        updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
      };
      _leads = [lead, ..._leads];
      _activity = [
        {
          id: uid(),
          action: "Created",
          entityType: "Lead",
          entityId: lead.id,
          entityName: lead.title,
          actorId: "me",
          actorName: "You",
          timestamp: BigInt(Date.now()) * BigInt(1_000_000),
        },
        ..._activity,
      ];
      return lead;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leads"] });
      qc.invalidateQueries({ queryKey: ["activity"] });
    },
  });
}

export function useUpdateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateLeadInput): Promise<Lead> => {
      const idx = _leads.findIndex((l) => l.id === input.id);
      if (idx === -1) throw new Error("Lead not found");
      const updated = {
        ..._leads[idx],
        ...input,
        updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
      };
      _leads = _leads.map((l) => (l.id === input.id ? updated : l));
      _activity = [
        {
          id: uid(),
          action: "Updated",
          entityType: "Lead",
          entityId: input.id,
          entityName: updated.title,
          actorId: "me",
          actorName: "You",
          timestamp: BigInt(Date.now()) * BigInt(1_000_000),
        },
        ..._activity,
      ];
      return updated;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["leads"] });
      qc.invalidateQueries({ queryKey: ["leads", vars.id] });
      qc.invalidateQueries({ queryKey: ["activity"] });
    },
  });
}

export function useDeleteLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const lead = _leads.find((l) => l.id === id);
      _leads = _leads.filter((l) => l.id !== id);
      if (lead)
        _activity = [
          {
            id: uid(),
            action: "Deleted",
            entityType: "Lead",
            entityId: id,
            entityName: lead.title,
            actorId: "me",
            actorName: "You",
            timestamp: BigInt(Date.now()) * BigInt(1_000_000),
          },
          ..._activity,
        ];
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leads"] });
      qc.invalidateQueries({ queryKey: ["activity"] });
    },
  });
}

// ─── Task Mutations ───────────────────────────────────────────────────────────

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateTaskInput): Promise<Task> => {
      const task: Task = {
        ...input,
        id: uid(),
        createdBy: "me",
        createdAt: BigInt(Date.now()) * BigInt(1_000_000),
        updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
      };
      _tasks = [task, ..._tasks];
      _activity = [
        {
          id: uid(),
          action: "Created",
          entityType: "Task",
          entityId: task.id,
          entityName: task.title,
          actorId: "me",
          actorName: "You",
          timestamp: BigInt(Date.now()) * BigInt(1_000_000),
        },
        ..._activity,
      ];
      return task;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["activity"] });
    },
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateTaskInput): Promise<Task> => {
      const idx = _tasks.findIndex((t) => t.id === input.id);
      if (idx === -1) throw new Error("Task not found");
      const updated = {
        ..._tasks[idx],
        ...input,
        updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
      };
      _tasks = _tasks.map((t) => (t.id === input.id ? updated : t));
      _activity = [
        {
          id: uid(),
          action: "Updated",
          entityType: "Task",
          entityId: input.id,
          entityName: updated.title,
          actorId: "me",
          actorName: "You",
          timestamp: BigInt(Date.now()) * BigInt(1_000_000),
        },
        ..._activity,
      ];
      return updated;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["tasks", vars.id] });
      qc.invalidateQueries({ queryKey: ["activity"] });
    },
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const task = _tasks.find((t) => t.id === id);
      _tasks = _tasks.filter((t) => t.id !== id);
      if (task)
        _activity = [
          {
            id: uid(),
            action: "Deleted",
            entityType: "Task",
            entityId: id,
            entityName: task.title,
            actorId: "me",
            actorName: "You",
            timestamp: BigInt(Date.now()) * BigInt(1_000_000),
          },
          ..._activity,
        ];
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["activity"] });
    },
  });
}

export function useUpdateTaskStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: TaskStatus;
    }): Promise<Task> => {
      const idx = _tasks.findIndex((t) => t.id === id);
      if (idx === -1) throw new Error("Task not found");
      const updated = {
        ..._tasks[idx],
        status,
        updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
      };
      _tasks = _tasks.map((t) => (t.id === id ? updated : t));
      _activity = [
        {
          id: uid(),
          action: status === "Completed" ? "Task Completed" : "Status Updated",
          entityType: "Task" as const,
          entityId: id,
          entityName: updated.title,
          actorId: "me",
          actorName: "You",
          timestamp: BigInt(Date.now()) * BigInt(1_000_000),
          details: `Status changed to ${status}`,
        },
        ..._activity,
      ];
      return updated;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["tasks", vars.id] });
      qc.invalidateQueries({ queryKey: ["activity"] });
    },
  });
}
