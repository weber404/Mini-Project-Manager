import { z } from "zod";
import mongoose from "mongoose";

export const isValidObjectId = (id: string): boolean => {
  return mongoose.Types.ObjectId.isValid(id) && new mongoose.Types.ObjectId(id).toString() === id;
};

export const createProjectSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { message: "Project title cannot be empty" })
    .max(150, { message: "Project title cannot exceed 150 characters" }),
  description: z
    .string()
    .max(1000, { message: "Description cannot exceed 1000 characters" })
    .optional()
    .default(""),
});

export const updateProjectSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, { message: "Project title cannot be empty" })
      .max(150, { message: "Project title cannot exceed 150 characters" })
      .optional(),
    description: z
      .string()
      .max(1000, { message: "Description cannot exceed 1000 characters" })
      .optional(),
  })
  .refine((data) => data.title !== undefined || data.description !== undefined, {
    message: "At least one field (title or description) must be provided to update",
  });

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
