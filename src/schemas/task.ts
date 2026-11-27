import { z } from "zod";
import { isValidObjectId } from "./project";

export const taskStatusEnum = z.enum(["todo", "in-progress", "done"], {
  message: "Status must be either 'todo', 'in-progress', or 'done'",
});

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { message: "Task title cannot be empty" })
    .max(200, { message: "Task title cannot exceed 200 characters" }),
  description: z
    .string()
    .max(2000, { message: "Description cannot exceed 2000 characters" })
    .optional()
    .default(""),
  status: taskStatusEnum.default("todo"),
  projectId: z
    .string()
    .min(1, { message: "Project ID is required" })
    .refine(isValidObjectId, { message: "Invalid project ID format" }),
  dueDate: z
    .string()
    .refine(
      (val) => !val || !isNaN(Date.parse(val)),
      { message: "Due date must be a valid date format (e.g. YYYY-MM-DD)" }
    )
    .optional()
    .nullable()
    .default(null),
});

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, { message: "Task title cannot be empty" })
      .max(200, { message: "Task title cannot exceed 200 characters" })
      .optional(),
    description: z
      .string()
      .max(2000, { message: "Description cannot exceed 2000 characters" })
      .optional(),
    status: taskStatusEnum.optional(),
    projectId: z
      .string()
      .refine(isValidObjectId, { message: "Invalid project ID format" })
      .optional(),
    dueDate: z
      .string()
      .refine(
        (val) => !val || !isNaN(Date.parse(val)),
        { message: "Due date must be a valid date format (e.g. YYYY-MM-DD)" }
      )
      .optional()
      .nullable(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.description !== undefined ||
      data.status !== undefined ||
      data.projectId !== undefined ||
      data.dueDate !== undefined,
    { message: "At least one field must be provided to update" }
  );

export const taskQuerySchema = z.object({
  status: z.enum(["todo", "in-progress", "done", "all"]).optional().default("all"),
  projectId: z
    .string()
    .refine((val) => val === "all" || isValidObjectId(val), {
      message: "Invalid project ID filter",
    })
    .optional()
    .default("all"),
  sortBy: z
    .enum(["dueDate-asc", "dueDate-desc", "created-desc"])
    .optional()
    .default("dueDate-asc"),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskQueryInput = z.infer<typeof taskQuerySchema>;
