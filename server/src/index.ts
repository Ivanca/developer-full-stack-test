import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { ApolloServer } from 'apollo-server-express';
import { typeDefs } from './graphql/schema';
import { resolvers } from './graphql/resolvers';
import { sequelize } from './config/database';
import { redisClient } from './config/redis';
import { requestLogger } from './middleware/requestLogger';
import { startCronJob } from './jobs/characterSync';

const PORT = process.env.PORT || 4000;

async function bootstrap() {
  const app = express();

  app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
  app.use(express.json());
  app.use(requestLogger);

  const server = new ApolloServer({
    typeDefs,
    resolvers,
    context: ({ req }) => ({ req }),
  });

  await server.start();
  server.applyMiddleware({ app: app as any, path: '/graphql' });

  // test DB connection
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }

  // test Redis connection
  try {
    await redisClient.ping();
    console.log('Redis connection established successfully.');
  } catch (error) {
    console.error('Unable to connect to Redis:', error);
  }

  startCronJob();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`GraphQL endpoint: http://localhost:${PORT}/graphql`);
  });
}

bootstrap().catch(console.error);
