import buildApp from './app';
import 'dotenv/config';

const fastify = buildApp();

const start = async (): Promise<void> => {
  try {
    const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;

    await fastify.listen({
      port,
      host: '0.0.0.0'
    });

    console.log(`🚀 Server running on http://localhost:${port}`);
    console.log(`📚 API Documentation available on http://localhost:${port}/docs`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();