import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const migrationProjects = pgTable("migration_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  status: text("status").notNull().default("pending"), // pending, analyzing, converting, validating, completed, error
  progress: text("progress").notNull().default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const uploadedFiles = pgTable("uploaded_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(), // Full path from ZIP archive (e.g., "John.SocialClub.Data/DataModel/ClubMemberModel.cs")
  fileType: text("file_type").notNull(),
  fileSize: text("file_size").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const migrationResults = pgTable("migration_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  analysisReport: jsonb("analysis_report"),
  modernizedFiles: jsonb("modernized_files"),
  migrationReport: jsonb("migration_report"),
  totalFiles: text("total_files").default("0"),
  convertedFiles: text("converted_files").default("0"),
  failedFiles: text("failed_files").default("0"),
  failedFileNames: jsonb("failed_file_names").default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertMigrationProjectSchema = createInsertSchema(migrationProjects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUploadedFileSchema = createInsertSchema(uploadedFiles).omit({
  id: true,
  createdAt: true,
});

export const insertMigrationResultSchema = createInsertSchema(migrationResults).omit({
  id: true,
  createdAt: true,
});

export type InsertMigrationProject = z.infer<typeof insertMigrationProjectSchema>;
export type MigrationProject = typeof migrationProjects.$inferSelect;

export type InsertUploadedFile = z.infer<typeof insertUploadedFileSchema>;
export type UploadedFile = typeof uploadedFiles.$inferSelect;

export type InsertMigrationResult = z.infer<typeof insertMigrationResultSchema>;
export type MigrationResult = typeof migrationResults.$inferSelect;
