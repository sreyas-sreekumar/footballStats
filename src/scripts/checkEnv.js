require('dotenv').config();

console.log('--- Environment Variable Verification ---');
console.log('PORT:', process.env.PORT);
console.log('Base URL:', process.env.FOOTBALL_API_BASE_URL);
console.log('API Key Status:', process.env.FOOTBALL_API_KEY ? 'LOADED ✅' : 'MISSING ❌');