import { Injectable, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { chromium } from 'playwright'; 

@Injectable()
export class ScraperService {
  private readonly logger = new Logger(ScraperService.name);
  private prisma = new PrismaClient();

  async scrape(url: string, type: 'CATEGORY' | 'PRODUCT') {
    this.logger.log(`Starting scrape for ${url} [${type}]...`);
    
    const browser = await chromium.launch({ headless: false }); // Visible for debugging
    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36'
    });
    const page = await context.newPage();
    
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      
      // Handle Cookie Banner
      try {
        const acceptBtn = await page.getByRole('button', { name: /Accept|Allow|Agree/i }).first();
        if (await acceptBtn.isVisible()) {
            await acceptBtn.click();
            await page.waitForTimeout(1000); 
        }
      } catch (e) {}

      // ==========================================
      // STRATEGY 1: IF SCRAPING A SINGLE PRODUCT
      // ==========================================
      if (type === 'PRODUCT') {
          this.logger.log('Scraping Product Details...');
          
          // 1. Get Description
          // WoB often puts description in a div with class "description" or similar
          const description = await page.locator('.description, #description, [itemprop="description"], div[class*="description"]').first().innerText().catch(() => '');

          // 2. Get Metadata (Author, ISBN, etc)
          // These are usually in a Key-Value list
          const author = await page.locator('.author, [itemprop="author"]').first().innerText().catch(() => '');
          
          // Try to find specific details in the specs table
          const isbn = await page.getByText('ISBN:').locator('xpath=..').innerText().catch(() => '');
          const publisher = await page.getByText('Publisher:').locator('xpath=..').innerText().catch(() => '');
          
          // 3. Save to DB
          const sourceId = url.split('/').pop() || 'unknown';
          
          this.logger.log(`Saving details for: ${sourceId}`);

          // We need to find the main product first to link the details
          const product = await this.prisma.product.findUnique({ where: { source_id: sourceId } });
          
          if (product) {
              await this.prisma.productDetail.upsert({
                  where: { productId: product.id },
                  update: {
                      description: description.substring(0, 2000), // Limit text size
                      author: author.replace('Author:', '').trim(),
                      isbn: isbn.replace('ISBN:', '').trim(),
                      publisher: publisher.replace('Publisher:', '').trim(),
                  },
                  create: {
                      productId: product.id,
                      description: description.substring(0, 2000),
                      author: author.replace('Author:', '').trim(),
                      isbn: isbn.replace('ISBN:', '').trim(),
                      publisher: publisher.replace('Publisher:', '').trim(),
                  }
              });
              this.logger.log('Product Details Saved!');
          } else {
              this.logger.warn(`Could not save details: Product ${sourceId} not found in main table.`);
          }
      }

      // ==========================================
      // STRATEGY 2: IF SCRAPING A CATEGORY (LIST)
      // ==========================================
      else if (type === 'CATEGORY') {
          this.logger.log('Scrolling to load images...');
          await page.evaluate(async () => {
            for (let i = 0; i < 4; i++) { 
                window.scrollBy(0, window.innerHeight);
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
          });

          this.logger.log('Analyzing book cards...');
          
          const books = await page.$$eval('li, article, div[class*="product-item"]', (cards) => {
            return cards.map((card) => {
              const element = card as HTMLElement;
              
              const linkElement = element.querySelector('a[href*="/book/"], a[href*="/products/"]') as HTMLElement;
              if (!linkElement) return null;
              
              const href = linkElement.getAttribute('href');
              const title = linkElement.innerText.trim();
              
              const text = element.innerText;
              const priceMatch = text.match(/£\s*(\d+(?:\.\d{1,2})?)/);
              
              const img = element.querySelector('img');
              let imageUrl = '';
              if (img) {
                 imageUrl = img.getAttribute('src') || img.getAttribute('srcset') || img.getAttribute('data-src') || '';
                 if (imageUrl.includes(' ')) imageUrl = imageUrl.split(' ')[0];
              }

              if (priceMatch && href) {
                 let cleanImage = imageUrl;
                 if (cleanImage && cleanImage.startsWith('/')) cleanImage = `https://www.worldofbooks.com${cleanImage}`;
                 if (cleanImage && cleanImage.includes('/_next/image?url=')) {
                      if (!cleanImage.startsWith('http')) cleanImage = `https://www.worldofbooks.com${cleanImage}`;
                 }

                 return {
                     title: title || 'Unknown Title',
                     priceText: priceMatch[1],
                     link: href,
                     imageUrl: cleanImage || ''
                 };
              }
              return null;
            }).filter(item => item !== null);
          });

          const uniqueBooks = Array.from(new Map(books.map(b => [b.link, b])).values());
          this.logger.log(`Found ${uniqueBooks.length} books. Saving...`);

          for (const book of uniqueBooks) {
             const cleanPrice = parseFloat(book.priceText);
             if (isNaN(cleanPrice) || cleanPrice === 0) continue;

             const fullUrl = book.link.startsWith('http') ? book.link : `https://www.worldofbooks.com${book.link}`;
             const sourceId = fullUrl.split('/').pop() || 'unknown';

             await this.prisma.product.upsert({
               where: { source_id: sourceId },
               update: { price: cleanPrice, image_url: book.imageUrl },
               create: {
                 title: book.title.substring(0, 100),
                 source_id: sourceId,
                 source_url: fullUrl,
                 price: cleanPrice,
                 image_url: book.imageUrl,
                 // Simple Category Link
                 category: { connectOrCreate: { where: { url }, create: { title: 'Scraped Category', slug: 'scraped', url } }}
               }
             });
          }
          this.logger.log(`Successfully saved books.`);
      }

    } catch (e) {
      this.logger.error('Scraping failed:', e);
    } finally {
      await browser.close();
    }
  }
}