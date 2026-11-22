const axios = require('axios');

//instantiate preconfigured hhtp client instnane

const apiClient = axios.create({
    baseURL : process.env.FOOTBALL_API_BASE_URL,
    headers: {
        'X-AUTH-Token': process.env.FOOTBALL_API_KEY,
    },
    timeout:10000,
});

async function fetchPremierLeagueTeams(){
    try {

        const response = await apiClient.get('/competitions/PL/teams');
        return response.data.teams;

    }
    catch(err)
    {
        console.error('There is an External API Error for fetchPremierleagueTeams' ,err.message);
        throw err;
    }


}

module.exports= {
    fetchPremierLeagueTeams,
};