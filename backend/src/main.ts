// backend/src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // UPDATED: Remove the specific 'origin' to allow Vercel to connect
  app.enableCors(); 

  await app.listen(process.env.PORT || 3000);
}
bootstrap();