const { createClient } = require('redis');

const redisClient = createClient({
    url: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
});

redisClient.on('error' , (err) =>{
    console.error('Redis Client Error :',err.message);
});

redisClient.on('connect', () => {
    console.log('Redis Successfully connected');
});

(async () => {
    if (!redisClient.isOpen){
        await redisClient.connect();
    }
})();


module.exports = redisClient;