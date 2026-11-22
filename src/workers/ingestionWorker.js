require('dotenv').config();
const cron = require('node-cron');
const { syncPremierLeagueTeams } = require('../services/ingestion');

console.log('⏰ [Cron Worker] Starting automated ingestion worker service...');

async function runWorker() {
  console.log('⏰ [Cron Worker] Triggering Premier League team sync...');
  try {
    const count = await syncPremierLeagueTeams();
    console.log(`⏰ [Cron Worker] Sync complete. Total teams processed: ${count}`);
  } catch (err) {
    console.error('⏰ [Cron Worker] Sync failed:', err.message || err);
  }
}

// Execute immediately on process startup
runWorker();

// Schedule to run every 12 hours
cron.schedule('0 */12 * * *', runWorker);