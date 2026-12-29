import { ConflictException, Injectable } from '@nestjs/common';
import { CreateAffiliateDto } from './dto/create-affiliate.dto';
import { Affiliate } from './interfaces/affiliate.interface';
import { UpdateAffiliateDto } from './dto/update-affiliate.dto';
import { AffiliateStatus } from './enums/affiliate-status.enum';
import {
  AffiliateRepository,
  DuplicateAffiliateDocumentError,
} from './repositories/affiliates.repository';

@Injectable()
export class AffiliatesService {
  constructor(private readonly repository: AffiliateRepository) {}

  findAll(status?: AffiliateStatus): Promise<Affiliate[]> {
    return this.repository.findAll(status);
  }

  findOne(id: string): Promise<Affiliate | null> {
    return this.repository.findById(id);
  }

  async create(data: CreateAffiliateDto): Promise<Affiliate> {
    try {
      return await this.repository.create({
        name: data.name,
        documentType: data.documentType,
        documentNumber: data.documentNumber,
        birthDate: data.birthDate,
        status: AffiliateStatus.ACTIVE,
        phone: data.phone,
        email: data.email ?? null,
      });
    } catch (error) {
      if (error instanceof DuplicateAffiliateDocumentError) {
        throw new ConflictException('Ya existe un afiliado con ese documento');
      }

      throw error;
    }
  }

  update(id: string, data: UpdateAffiliateDto): Promise<Affiliate | null> {
    return this.repository.update(id, data);
  }

  remove(id: string): Promise<boolean> {
    return this.repository.remove(id);
  }
}
