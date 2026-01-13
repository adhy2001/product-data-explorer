// backend/src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // ALLOW FRONTEND TO TALK TO BACKEND
  app.enableCors({
    origin: 'http://localhost:3001', // This matches your frontend URL exactly
  });

  await app.listen(3000);
}
bootstrap();