import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ScraperModule } from './scraper/scraper.module';
import { ProductsModule } from './products/products.module'; // <--- Check this import

@Module({
  imports: [
    BullModule.forRoot({
      connection: { host: 'localhost', port: 6379 },
    }),
    ScraperModule,
    ProductsModule, // <--- Ensure this is here
  ],
})
export class AppModule {}