import 'dotenv/config';
import bcrypt from "bcryptjs";
import { drizzle } from 'drizzle-orm/neon-serverless';
import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from "ws";
import * as schema from "../shared/schema.ts";

neonConfig.webSocketConstructor = ws;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool, schema });

async function createClientUser() {
  try {
    const hashedPassword = await bcrypt.hash("client123", 12);
    
    const clientUser = {
      email: "john.doe@example.com",
      password: hashedPassword,
      firstName: "John",
      lastName: "Doe",
      role: "client"
    };

    const [user] = await db.insert(schema.users).values(clientUser).returning();
    
    // Create corresponding patient record
    const patientRecord = {
      firstName: "John",
      lastName: "Doe",
      dateOfBirth: new Date("1990-01-01"),
      email: "john.doe@example.com",
      phone: "123-456-7890",
      consentEmail: true,
      consentReferral: false
    };

    const [patient] = await db.insert(schema.patients).values(patientRecord).returning();
    
    console.log("✅ Client user created successfully:");
    console.log("Email: john.doe@example.com");
    console.log("Password: client123");
    console.log("Role: client");
    console.log("User ID:", user.id);
    console.log("Patient ID:", patient.id);
    
  } catch (error) {
    console.error("❌ Error creating client user:", error);
  } finally {
    await pool.end();
  }
}

createClientUser();
