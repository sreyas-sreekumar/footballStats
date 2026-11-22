require('dotenv').config();
const {fetchPremierLeagueTeams} = require('../services/footballApi');

async function testFetch(){
    try{
        console.log('Fetching EPL teams from football-data.org');
        const teams = await fetchPremierLeagueTeams();

        console.log(`Success -> recieved ${teams.length} teams`);
        console.log('First sample team :',{
            id:teams[0].id,
            name: teams[0].name,
            tla: teams[0].tla,
            crest: teams[0].crest
        });        
    }
    catch(err){
        console.error('Integration test failed fetching EPL teams',err.message);
        
    }

}

testFetch();