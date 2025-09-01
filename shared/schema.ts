import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer, real, uuid, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table for authentication
export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clerkId: varchar("clerk_id").unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  role: varchar("role", { enum: ["admin", "nurse", "client"] }).notNull().default("client"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Patients table
export const patients = pgTable("patients", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  dateOfBirth: timestamp("date_of_birth").notNull(),
  email: text("email"),
  phone: text("phone"),
  consentEmail: boolean("consent_email").notNull().default(false),
  consentReferral: boolean("consent_referral").notNull().default(false),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Visits table
export const visits = pgTable("visits", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: uuid("patient_id").notNull().references(() => patients.id),
  screenerId: uuid("screener_id").notNull().references(() => users.id),
  locationId: text("location_id"),
  visitedAt: timestamp("visited_at").notNull().default(sql`now()`),
  notes: text("notes"),
  referralFlag: boolean("referral_flag").notNull().default(false),
  referralReason: text("referral_reason"),
  pdfUrl: text("pdf_url"),
  overallBand: varchar("overall_band", { enum: ["Green", "Amber", "Red"] }),
  status: varchar("status", { enum: ["in_progress", "completed", "cancelled"] }).notNull().default("in_progress"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Family History
export const familyHistory = pgTable("family_history", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  visitId: uuid("visit_id").notNull().references(() => visits.id),
  heartDisease: boolean("heart_disease").notNull().default(false),
  hypertension: boolean("hypertension").notNull().default(false),
  highCholesterol: boolean("high_cholesterol").notNull().default(false),
  diabetes: boolean("diabetes").notNull().default(false),
  stroke: boolean("stroke").notNull().default(false),
  suddenDeath: boolean("sudden_death").notNull().default(false),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Lifestyle
export const lifestyle = pgTable("lifestyle", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  visitId: uuid("visit_id").notNull().references(() => visits.id),
  smokingStatus: varchar("smoking_status", { enum: ["Never", "Former", "Current"] }).notNull(),
  alcoholPattern: varchar("alcohol_pattern", { enum: ["None", "Moderate", "High"] }).notNull(),
  sleepHours: real("sleep_hours").notNull(),
  stressLevel: integer("stress_level").notNull(), // 0-10
  dietQuality: varchar("diet_quality", { enum: ["Poor", "Average", "Good"] }).notNull(),
  exerciseLevel: varchar("exercise_level", { enum: ["None", "Light", "Moderate", "Vigorous"] }).notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Physical measurements
export const physical = pgTable("physical", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  visitId: uuid("visit_id").notNull().references(() => visits.id),
  heightCm: real("height_cm").notNull(),
  weightKg: real("weight_kg").notNull(),
  waistCm: real("waist_cm").notNull(),
  bodyFatPct: real("body_fat_pct"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Vitals
export const vitals = pgTable("vitals", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  visitId: uuid("visit_id").notNull().references(() => visits.id),
  bpSys1: integer("bp_sys_1").notNull(),
  bpDia1: integer("bp_dia_1").notNull(),
  bpSys2: integer("bp_sys_2"),
  bpDia2: integer("bp_dia_2"),
  bpSys3: integer("bp_sys_3"),
  bpDia3: integer("bp_dia_3"),
  heartRateBpm: real("heart_rate_bpm").notNull(),
  hrRegular: boolean("hr_regular").notNull().default(true),
  afScreen: text("af_screen"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Blood work
export const bloods = pgTable("bloods", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  visitId: uuid("visit_id").notNull().references(() => visits.id),
  cholTotal: real("chol_total").notNull(),
  hdl: real("hdl").notNull(),
  glucose: real("glucose").notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Threshold sets
export const thresholdSets = pgTable("threshold_sets", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  isDefault: boolean("is_default").notNull().default(false),
  createdBy: uuid("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Threshold rules
export const thresholdRules = pgTable("threshold_rules", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  setId: uuid("set_id").notNull().references(() => thresholdSets.id),
  metricKey: text("metric_key").notNull(), // bmi, bp_sys, bp_dia, hdl, chol_ratio, glucose, whr, bf_pct, hr
  comparator: varchar("comparator", { enum: ["higherIsWorse", "lowerIsWorse"] }).notNull(),
  greenMax: real("green_max").notNull(),
  amberMax: real("amber_max").notNull(),
  unit: text("unit").notNull(),
  adviceGreen: text("advice_green").notNull(),
  adviceAmber: text("advice_amber").notNull(),
  adviceRed: text("advice_red").notNull(),
});

// Resource templates
export const resourceTemplates = pgTable("resource_templates", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: varchar("type", { enum: ["pamphlet", "email"] }).notNull(),
  urlOrHtml: text("url_or_html").notNull(),
  metricKeys: jsonb("metric_keys").notNull().$type<string[]>(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Organization branding
export const branding = pgTable("branding", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  orgName: text("org_name").notNull(),
  logoUrl: text("logo_url"),
  contactText: text("contact_text"),
  disclaimerText: text("disclaimer_text"),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  visits: many(visits),
  thresholdSets: many(thresholdSets),
}));

export const patientsRelations = relations(patients, ({ many }) => ({
  visits: many(visits),
}));

export const visitsRelations = relations(visits, ({ one, many }) => ({
  patient: one(patients, { fields: [visits.patientId], references: [patients.id] }),
  screener: one(users, { fields: [visits.screenerId], references: [users.id] }),
  familyHistory: one(familyHistory),
  lifestyle: one(lifestyle),
  physical: one(physical),
  vitals: one(vitals),
  bloods: one(bloods),
}));

export const familyHistoryRelations = relations(familyHistory, ({ one }) => ({
  visit: one(visits, { fields: [familyHistory.visitId], references: [visits.id] }),
}));

export const lifestyleRelations = relations(lifestyle, ({ one }) => ({
  visit: one(visits, { fields: [lifestyle.visitId], references: [visits.id] }),
}));

export const physicalRelations = relations(physical, ({ one }) => ({
  visit: one(visits, { fields: [physical.visitId], references: [visits.id] }),
}));

export const vitalsRelations = relations(vitals, ({ one }) => ({
  visit: one(visits, { fields: [vitals.visitId], references: [visits.id] }),
}));

export const bloodsRelations = relations(bloods, ({ one }) => ({
  visit: one(visits, { fields: [bloods.visitId], references: [visits.id] }),
}));

export const thresholdSetsRelations = relations(thresholdSets, ({ one, many }) => ({
  createdBy: one(users, { fields: [thresholdSets.createdBy], references: [users.id] }),
  rules: many(thresholdRules),
}));

export const thresholdRulesRelations = relations(thresholdRules, ({ one }) => ({
  set: one(thresholdSets, { fields: [thresholdRules.setId], references: [thresholdSets.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["admin", "nurse", "client"]).default("client")
});

export const insertPatientSchema = createInsertSchema(patients).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  dateOfBirth: z.union([z.string(), z.date()]).transform((val) => new Date(val))
});

export const insertVisitSchema = createInsertSchema(visits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  visitedAt: z.union([z.string(), z.date()]).transform((val) => new Date(val)).optional()
});

export const insertFamilyHistorySchema = createInsertSchema(familyHistory).omit({
  id: true,
  createdAt: true,
});

export const insertLifestyleSchema = createInsertSchema(lifestyle).omit({
  id: true,
  createdAt: true,
});

export const insertPhysicalSchema = createInsertSchema(physical).omit({
  id: true,
  createdAt: true,
});

export const insertVitalsSchema = createInsertSchema(vitals).omit({
  id: true,
  createdAt: true,
});

export const insertBloodsSchema = createInsertSchema(bloods).omit({
  id: true,
  createdAt: true,
});

export const insertThresholdSetSchema = createInsertSchema(thresholdSets).omit({
  id: true,
  createdAt: true,
});

export const insertThresholdRuleSchema = createInsertSchema(thresholdRules).omit({
  id: true,
});

export const insertResourceTemplateSchema = createInsertSchema(resourceTemplates).omit({
  id: true,
  createdAt: true,
});

export const insertBrandingSchema = createInsertSchema(branding).omit({
  id: true,
  updatedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Patient = typeof patients.$inferSelect;
export type InsertPatient = z.infer<typeof insertPatientSchema>;

export type Visit = typeof visits.$inferSelect;
export type InsertVisit = z.infer<typeof insertVisitSchema>;

export type FamilyHistory = typeof familyHistory.$inferSelect;
export type InsertFamilyHistory = z.infer<typeof insertFamilyHistorySchema>;

export type Lifestyle = typeof lifestyle.$inferSelect;
export type InsertLifestyle = z.infer<typeof insertLifestyleSchema>;

export type Physical = typeof physical.$inferSelect;
export type InsertPhysical = z.infer<typeof insertPhysicalSchema>;

export type Vitals = typeof vitals.$inferSelect;
export type InsertVitals = z.infer<typeof insertVitalsSchema>;

export type Bloods = typeof bloods.$inferSelect;
export type InsertBloods = z.infer<typeof insertBloodsSchema>;

export type ThresholdSet = typeof thresholdSets.$inferSelect;
export type InsertThresholdSet = z.infer<typeof insertThresholdSetSchema>;

export type ThresholdRule = typeof thresholdRules.$inferSelect;
export type InsertThresholdRule = z.infer<typeof insertThresholdRuleSchema>;

export type ResourceTemplate = typeof resourceTemplates.$inferSelect;
export type InsertResourceTemplate = z.infer<typeof insertResourceTemplateSchema>;

export type Branding = typeof branding.$inferSelect;
export type InsertBranding = z.infer<typeof insertBrandingSchema>;
