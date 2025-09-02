import { db } from '../server/db.ts';
import { users } from '../shared/schema.ts';
import { eq } from 'drizzle-orm';

async function setupNurseUser() {
  try {
    console.log('Setting up nurse user...');
    
    // Find users with client role and update to nurse
    const clientUsers = await db.select().from(users).where(eq(users.role, 'client'));
    
    if (clientUsers.length > 0) {
      for (const user of clientUsers) {
        await db.update(users)
          .set({ role: 'nurse' })
          .where(eq(users.id, user.id));
        
        console.log(`Updated user ${user.email} to nurse role`);
      }
    }
    
    console.log('Nurse user setup completed successfully!');
  } catch (error) {
    console.error('Error setting up nurse user:', error);
  }
}

setupNurseUser();
