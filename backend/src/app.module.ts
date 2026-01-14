import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ScraperModule } from './scraper/scraper.module';
import { ProductsModule } from './products/products.module'; // <--- Check this import

@Module({
  imports: [
  BullModule.forRoot({
  // If REDIS_URL exists (Cloud), use it. Otherwise use localhost (Local).
  connection: process.env.REDIS_URL 
    ? { url: process.env.REDIS_URL } 
    : { host: process.env.REDIS_HOST || 'localhost', port: 6379 },
}),
    ScraperModule,
    ProductsModule, // <--- Ensure this is here
  ],
})
export class AppModule {}