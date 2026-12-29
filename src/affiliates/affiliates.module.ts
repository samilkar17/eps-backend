import { Module } from '@nestjs/common';
import { AffiliatesService } from './affiliates.service';
import { AffiliatesController } from './affiliates.controller';
import { DatabaseModule } from '../database/database.module';
import { AffiliateRepository } from './repositories/affiliates.repository';
import { PrismaAffiliateRepository } from './repositories/prisma-affiliate.repository';

@Module({
  imports: [DatabaseModule],
  controllers: [AffiliatesController],
  providers: [
    AffiliatesService,
    {
      provide: AffiliateRepository,
      useClass: PrismaAffiliateRepository,
    },
  ],
})
export class AffiliatesModule {}
