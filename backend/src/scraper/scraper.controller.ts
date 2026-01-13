import { Controller, Post, Body } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Controller('scraper')
export class ScraperController {
  constructor(@InjectQueue('scrape-queue') private queue: Queue) {}

  @Post('trigger')
  async trigger(@Body() body: { url: string; type: 'CATEGORY' | 'PRODUCT' }) {
    await this.queue.add('scrape-job', body); // Add to queue
    return { message: 'Scraping started in background!' };
  }
}