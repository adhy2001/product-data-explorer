import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq'; // <--- Import this
import { ScraperService } from './scraper.service';
import { ScraperController } from './scraper.controller';
import { ScraperProcessor } from './scraper.processor';

@Module({
  imports: [
    // We must register the queue here so the Controller can use it
    BullModule.registerQueue({
      name: 'scrape-queue',
    }),
  ],
  controllers: [ScraperController],
  providers: [ScraperService, ScraperProcessor],
})
export class ScraperModule {}
