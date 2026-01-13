import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { ScraperService } from './scraper.service';

@Processor('scrape-queue')
export class ScraperProcessor extends WorkerHost {
  constructor(private scraper: ScraperService) { super(); }

  async process(job: Job) {
    // This runs in the background
    await this.scraper.scrape(job.data.url, job.data.type);
  }
}