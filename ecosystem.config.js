module.exports = {
  apps: [
    {
      name: 'assignment2-app-3000',
      script: './src/server.js',
      env: {
        PORT: 3000,
        DB_HOST: 'localhost',
        DB_PORT: 5432,
        DB_NAME: 'assignment2_db',
        DB_USER: 'postgres',
        DB_PASSWORD: 'postgres'
      }
    },
    {
      name: 'assignment2-app-4000',
      script: './src/server.js',
      env: {
        PORT: 4000,
        DB_HOST: 'localhost',
        DB_PORT: 5432,
        DB_NAME: 'assignment2_db',
        DB_USER: 'postgres',
        DB_PASSWORD: 'postgres'
      }
    }
  ]
};
