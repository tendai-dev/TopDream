import 'dotenv/config';
import bcrypt from "bcryptjs";
import { drizzle } from 'drizzle-orm/neon-serverless';
import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from "ws";
import * as schema from "../shared/schema.ts";

neonConfig.webSocketConstructor = ws;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool, schema });

async function createAdminUser() {
  try {
    const hashedPassword = await bcrypt.hash("admin123", 12);
    
    const adminUser = {
      email: "admin@topdream.com",
      password: hashedPassword,
      firstName: "Admin",
      lastName: "User",
      role: "admin"
    };

    const [user] = await db.insert(schema.users).values(adminUser).returning();
    
    console.log("✅ Admin user created successfully:");
    console.log("Email: admin@topdream.com");
    console.log("Password: admin123");
    console.log("Role: admin");
    console.log("User ID:", user.id);
    
  } catch (error) {
    console.error("❌ Error creating admin user:", error);
  } finally {
    await pool.end();
  }
}

createAdminUser();
