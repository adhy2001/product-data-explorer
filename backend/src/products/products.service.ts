import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class ProductsService {
  private prisma = new PrismaClient();

  async findAll() {
    return this.prisma.product.findMany({
      orderBy: { last_scraped_at: 'desc' },
      include: { 
        details: true // <--- CHANGED FROM 'product_detail' TO 'details'
      }
    });
  }
}