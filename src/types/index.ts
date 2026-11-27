export type TaskStatus = "todo" | "in-progress" | "done";

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IProject {
  _id: string;
  title: string;
  description?: string;
  ownerId: string;
  taskCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ITask {
  _id: string;
  projectId: string;
  projectName?: string;
  ownerId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  dueDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalProjects: number;
  recentlyCreatedProjects: number;
  totalTasks: number;
  todoTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  tasksDueToday: number;
  upcomingTasks: number;
  completionRate: number;
  completedTasksPercentage: number;
  completionPercentage?: number; // alias for backwards compatibility
  recentProjects?: IProject[];
  recentTasks?: ITask[];
  upcomingDeadlines?: ITask[];
}

export type ActivityType =
  | "project_created"
  | "project_updated"
  | "task_created"
  | "task_updated"
  | "task_completed";

export interface DashboardActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  subtitle?: string;
  timestamp: string;
  link: string;
  status?: TaskStatus;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
}
