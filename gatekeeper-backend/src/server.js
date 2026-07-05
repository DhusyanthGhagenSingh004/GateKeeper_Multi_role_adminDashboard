const app = require('./app');

async function start() {
  try {
    const env = require('./config/env');
    const prisma = require('./config/prisma');

    await prisma.$connect();
    console.log('Connected to PostgreSQL');

    app.listen(env.port, () => {
      console.log(`GateKeeper API server running on port ${env.port}`);
      console.log(`Environment: ${env.nodeEnv}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
