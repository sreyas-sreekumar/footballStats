require('dotenv').config();
const{syncPremierLeagueTeams} = require('../services/ingestion');

async function run(){
    try{
        console.log('Executing Premier League IngestionScripts');
        const count = await syncPremierLeagueTeams();
        console.log(`Ingestion Complete with ${count} teams processed`);

        process.exit(0);
    }
    catch(err)
    {
        console.error('INGESTION FAILED for SCRIPT',err.message);
        process.exit(1);
    }

}

run();