const pool = require('../db');
const {fetchPremierLeagueTeams} = require('./footballApi');
const redisClient = require('../config/redis');

async function syncPremierLeagueTeams(){

    console.log('INGESTION WORKER : starting team sync from da external API');

    try{
        const teams = await fetchPremierLeagueTeams();
        let syncedCount = 0;

        for (const team of teams){
            const query = `
                INSERT INTO teams (external_id,name,logo_url,updated_at)
                VALUES ($1,$2,$3,NOW())
                ON CONFLICT (external_id)
                DO UPDATE SET
                    name = EXCLUDED.name,
                    logo_url = EXCLUDED.logo_url,
                    updated_at = NOW()
                RETURNING *;
            `;
           
            const values = [team.id,team.name,team.crest];
            await pool.query(query,values);
            syncedCount++;
        }

        //cache invalidation
        await redisClient.del('teams:all');
        console.log('ingestion worker - invalidated stale redis cache for teams:all');

        console.log(`Ingestion Worker : successfully synced ${syncedCount} teams to PostGreSQL`);
        return syncedCount;
    }
    catch(err){
        console.error('INGESTION WORKER FAILED',err.message);
        throw err;
    }

}

module.exports = {
    syncPremierLeagueTeams,
};