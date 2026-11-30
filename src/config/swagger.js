const { version } = require('os');
const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title:'Football Stats REST API',
            version: '1.0.0',
            description: 'REST API for Premier League Teams statistics,user authentication and favourites with Redis caching',
        },
        servers:[
            {
                url:'http://localhost:8000',
                description:'Local /Docker development server',
            },
        ],
        components:{
            securitySchemes: {
                bearerAuth:{
                    type:'http',
                    scheme:'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
    },
    apis: [path.join(__dirname, '../routes/*.js')],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec