import 'dotenv/config';
import bcrypt from "bcryptjs";
import { drizzle } from 'drizzle-orm/neon-serverless';
import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from "ws";
import * as schema from "../shared/schema.ts";

neonConfig.webSocketConstructor = ws;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool, schema });

async function createNurseUser() {
  try {
    const hashedPassword = await bcrypt.hash("nurse123", 12);
    
    const nurseUser = {
      email: "nurse@topdream.com",
      password: hashedPassword,
      firstName: "Sarah",
      lastName: "Chen",
      role: "nurse"
    };

    const [user] = await db.insert(schema.users).values(nurseUser).returning();
    
    console.log("✅ Nurse user created successfully:");
    console.log("Email: nurse@topdream.com");
    console.log("Password: nurse123");
    console.log("Role: nurse");
    console.log("User ID:", user.id);
    
  } catch (error) {
    console.error("❌ Error creating nurse user:", error);
  } finally {
    await pool.end();
  }
}

createNurseUser();
