/**
 * Standalone database seeder.
 * Usage: npm run seed   (from the server folder)
 */
require('dotenv').config();
const { connectDB, disconnectDB } = require('./config/db');
const { ensureSeedData, DEFAULT_ADMIN, DEFAULT_MEMBERS } = require('./utils/seedData');

(async () => {
  try {
    await connectDB();
    const result = await ensureSeedData();
    console.log(result.seeded ? '[seed] Seeding completed.' : '[seed] Data already present; nothing to seed.');
    console.log('[seed] Administrator:', DEFAULT_ADMIN.email, '/', DEFAULT_ADMIN.password);
    console.log('[seed] Members:', DEFAULT_MEMBERS.map((m) => m.email).join(', '));
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('[seed] Failed:', err.message);
    process.exit(1);
  }
})();
