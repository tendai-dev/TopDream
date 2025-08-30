import { eq, desc, and, gte, lte, or, like } from "drizzle-orm";
import { db } from "./db";
import {
  users, clients, visits, familyHistory, lifestyle, physical, vitals, bloods,
  thresholdSets, thresholdRules, resourceTemplates, branding,
  type User, type InsertUser, type Client, type InsertClient,
  type Visit, type InsertVisit, type FamilyHistory, type InsertFamilyHistory,
  type Lifestyle, type InsertLifestyle, type Physical, type InsertPhysical,
  type Vitals, type InsertVitals, type Bloods, type InsertBloods,
  type ThresholdSet, type InsertThresholdSet, type ThresholdRule, type InsertThresholdRule,
  type ResourceTemplate, type InsertResourceTemplate, type Branding, type InsertBranding
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByClerkId(clerkId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  
  // Clients
  searchClients(query: string): Promise<Client[]>;
  getClient(id: string): Promise<Client | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: string, updates: Partial<Client>): Promise<Client>;
  
  // Visits
  getVisit(id: string): Promise<Visit | undefined>;
  getClientVisits(clientId: string): Promise<Visit[]>;
  createVisit(visit: InsertVisit): Promise<Visit>;
  updateVisit(id: string, updates: Partial<Visit>): Promise<Visit>;
  getRecentVisits(limit?: number): Promise<Visit[]>;
  
  // Visit components
  getFamilyHistory(visitId: string): Promise<FamilyHistory | undefined>;
  saveFamilyHistory(data: InsertFamilyHistory): Promise<FamilyHistory>;
  updateFamilyHistory(visitId: string, data: Partial<FamilyHistory>): Promise<FamilyHistory>;
  
  getLifestyle(visitId: string): Promise<Lifestyle | undefined>;
  saveLifestyle(data: InsertLifestyle): Promise<Lifestyle>;
  updateLifestyle(visitId: string, data: Partial<Lifestyle>): Promise<Lifestyle>;
  
  getPhysical(visitId: string): Promise<Physical | undefined>;
  savePhysical(data: InsertPhysical): Promise<Physical>;
  updatePhysical(visitId: string, data: Partial<Physical>): Promise<Physical>;
  
  getVitals(visitId: string): Promise<Vitals | undefined>;
  saveVitals(data: InsertVitals): Promise<Vitals>;
  updateVitals(visitId: string, data: Partial<Vitals>): Promise<Vitals>;
  
  getBloods(visitId: string): Promise<Bloods | undefined>;
  saveBloods(data: InsertBloods): Promise<Bloods>;
  updateBloods(visitId: string, data: Partial<Bloods>): Promise<Bloods>;
  
  // Thresholds
  getActiveThresholdSet(): Promise<ThresholdSet | undefined>;
  getThresholdSets(): Promise<ThresholdSet[]>;
  createThresholdSet(set: InsertThresholdSet): Promise<ThresholdSet>;
  updateThresholdSet(id: string, updates: Partial<ThresholdSet>): Promise<ThresholdSet>;
  setActiveThresholdSet(id: string): Promise<void>;
  
  getThresholdRules(setId: string): Promise<ThresholdRule[]>;
  saveThresholdRules(rules: InsertThresholdRule[]): Promise<ThresholdRule[]>;
  
  // Resources
  getResourceTemplates(): Promise<ResourceTemplate[]>;
  createResourceTemplate(template: InsertResourceTemplate): Promise<ResourceTemplate>;
  updateResourceTemplate(id: string, updates: Partial<ResourceTemplate>): Promise<ResourceTemplate>;
  deleteResourceTemplate(id: string): Promise<void>;
  
  // Branding
  getBranding(): Promise<Branding | undefined>;
  saveBranding(branding: InsertBranding): Promise<Branding>;
  updateBranding(updates: Partial<Branding>): Promise<Branding>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByClerkId(clerkId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
    return user || undefined;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [updated] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return updated;
  }

  // Clients
  async searchClients(query: string): Promise<Client[]> {
    return await db.select().from(clients)
      .where(or(
        like(clients.firstName, `%${query}%`),
        like(clients.lastName, `%${query}%`),
        like(clients.email, `%${query}%`)
      ))
      .orderBy(desc(clients.createdAt))
      .limit(50);
  }

  async getClient(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client || undefined;
  }

  async createClient(client: InsertClient): Promise<Client> {
    const [created] = await db.insert(clients).values(client).returning();
    return created;
  }

  async updateClient(id: string, updates: Partial<Client>): Promise<Client> {
    const [updated] = await db.update(clients).set(updates).where(eq(clients.id, id)).returning();
    return updated;
  }

  // Visits
  async getVisit(id: string): Promise<Visit | undefined> {
    const [visit] = await db.select().from(visits).where(eq(visits.id, id));
    return visit || undefined;
  }

  async getClientVisits(clientId: string): Promise<Visit[]> {
    return await db.select().from(visits)
      .where(eq(visits.clientId, clientId))
      .orderBy(desc(visits.visitedAt));
  }

  async createVisit(visit: InsertVisit): Promise<Visit> {
    const [created] = await db.insert(visits).values(visit).returning();
    return created;
  }

  async updateVisit(id: string, updates: Partial<Visit>): Promise<Visit> {
    const [updated] = await db.update(visits).set(updates).where(eq(visits.id, id)).returning();
    return updated;
  }

  async getRecentVisits(limit = 10): Promise<Visit[]> {
    return await db.select().from(visits)
      .orderBy(desc(visits.visitedAt))
      .limit(limit);
  }

  // Visit components
  async getFamilyHistory(visitId: string): Promise<FamilyHistory | undefined> {
    const [history] = await db.select().from(familyHistory).where(eq(familyHistory.visitId, visitId));
    return history || undefined;
  }

  async saveFamilyHistory(data: InsertFamilyHistory): Promise<FamilyHistory> {
    const [saved] = await db.insert(familyHistory).values(data).returning();
    return saved;
  }

  async updateFamilyHistory(visitId: string, data: Partial<FamilyHistory>): Promise<FamilyHistory> {
    const [updated] = await db.update(familyHistory).set(data).where(eq(familyHistory.visitId, visitId)).returning();
    return updated;
  }

  async getLifestyle(visitId: string): Promise<Lifestyle | undefined> {
    const [ls] = await db.select().from(lifestyle).where(eq(lifestyle.visitId, visitId));
    return ls || undefined;
  }

  async saveLifestyle(data: InsertLifestyle): Promise<Lifestyle> {
    const [saved] = await db.insert(lifestyle).values(data).returning();
    return saved;
  }

  async updateLifestyle(visitId: string, data: Partial<Lifestyle>): Promise<Lifestyle> {
    const [updated] = await db.update(lifestyle).set(data).where(eq(lifestyle.visitId, visitId)).returning();
    return updated;
  }

  async getPhysical(visitId: string): Promise<Physical | undefined> {
    const [phys] = await db.select().from(physical).where(eq(physical.visitId, visitId));
    return phys || undefined;
  }

  async savePhysical(data: InsertPhysical): Promise<Physical> {
    const [saved] = await db.insert(physical).values(data).returning();
    return saved;
  }

  async updatePhysical(visitId: string, data: Partial<Physical>): Promise<Physical> {
    const [updated] = await db.update(physical).set(data).where(eq(physical.visitId, visitId)).returning();
    return updated;
  }

  async getVitals(visitId: string): Promise<Vitals | undefined> {
    const [v] = await db.select().from(vitals).where(eq(vitals.visitId, visitId));
    return v || undefined;
  }

  async saveVitals(data: InsertVitals): Promise<Vitals> {
    const [saved] = await db.insert(vitals).values(data).returning();
    return saved;
  }

  async updateVitals(visitId: string, data: Partial<Vitals>): Promise<Vitals> {
    const [updated] = await db.update(vitals).set(data).where(eq(vitals.visitId, visitId)).returning();
    return updated;
  }

  async getBloods(visitId: string): Promise<Bloods | undefined> {
    const [b] = await db.select().from(bloods).where(eq(bloods.visitId, visitId));
    return b || undefined;
  }

  async saveBloods(data: InsertBloods): Promise<Bloods> {
    const [saved] = await db.insert(bloods).values(data).returning();
    return saved;
  }

  async updateBloods(visitId: string, data: Partial<Bloods>): Promise<Bloods> {
    const [updated] = await db.update(bloods).set(data).where(eq(bloods.visitId, visitId)).returning();
    return updated;
  }

  // Thresholds
  async getActiveThresholdSet(): Promise<ThresholdSet | undefined> {
    const [activeSet] = await db.select().from(thresholdSets).where(eq(thresholdSets.isDefault, true));
    return activeSet || undefined;
  }

  async getThresholdSets(): Promise<ThresholdSet[]> {
    return await db.select().from(thresholdSets).orderBy(desc(thresholdSets.createdAt));
  }

  async createThresholdSet(set: InsertThresholdSet): Promise<ThresholdSet> {
    const [created] = await db.insert(thresholdSets).values(set).returning();
    return created;
  }

  async updateThresholdSet(id: string, updates: Partial<ThresholdSet>): Promise<ThresholdSet> {
    const [updated] = await db.update(thresholdSets).set(updates).where(eq(thresholdSets.id, id)).returning();
    return updated;
  }

  async setActiveThresholdSet(id: string): Promise<void> {
    // First, set all to inactive
    await db.update(thresholdSets).set({ isDefault: false });
    // Then set the selected one as active
    await db.update(thresholdSets).set({ isDefault: true }).where(eq(thresholdSets.id, id));
  }

  async getThresholdRules(setId: string): Promise<ThresholdRule[]> {
    return await db.select().from(thresholdRules).where(eq(thresholdRules.setId, setId));
  }

  async saveThresholdRules(rules: InsertThresholdRule[]): Promise<ThresholdRule[]> {
    if (rules.length === 0) return [];
    const saved = await db.insert(thresholdRules).values(rules).returning();
    return saved;
  }

  // Resources
  async getResourceTemplates(): Promise<ResourceTemplate[]> {
    return await db.select().from(resourceTemplates).orderBy(desc(resourceTemplates.createdAt));
  }

  async createResourceTemplate(template: InsertResourceTemplate): Promise<ResourceTemplate> {
    const [created] = await db.insert(resourceTemplates).values(template).returning();
    return created;
  }

  async updateResourceTemplate(id: string, updates: Partial<ResourceTemplate>): Promise<ResourceTemplate> {
    const [updated] = await db.update(resourceTemplates).set(updates).where(eq(resourceTemplates.id, id)).returning();
    return updated;
  }

  async deleteResourceTemplate(id: string): Promise<void> {
    await db.delete(resourceTemplates).where(eq(resourceTemplates.id, id));
  }

  // Branding
  async getBranding(): Promise<Branding | undefined> {
    const [brand] = await db.select().from(branding).orderBy(desc(branding.updatedAt)).limit(1);
    return brand || undefined;
  }

  async saveBranding(brandingData: InsertBranding): Promise<Branding> {
    const [saved] = await db.insert(branding).values(brandingData).returning();
    return saved;
  }

  async updateBranding(updates: Partial<Branding>): Promise<Branding> {
    const existing = await this.getBranding();
    if (existing) {
      const [updated] = await db.update(branding).set(updates).where(eq(branding.id, existing.id)).returning();
      return updated;
    } else {
      return await this.saveBranding(updates as InsertBranding);
    }
  }
}

export const storage = new DatabaseStorage();
