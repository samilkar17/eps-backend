import { ConflictException, Injectable } from '@nestjs/common';
import { CreateAffiliateDto } from './dto/create-affiliate.dto';
import { randomUUID } from 'node:crypto';
import { Affiliate } from './interfaces/affiliate.interface';
import { UpdateAffiliateDto } from './dto/update-affiliate.dto';
import { DocumentType } from './enums/document-type.enum';
import { AffiliateStatus } from './enums/affiliate-status.enum';

@Injectable()
export class AffiliatesService {
  private readonly affiliates: Affiliate[] = [
    {
      id: 'afi-001',
      name: 'Laura',
      documentType: DocumentType.CITIZENSHIP_CARD,
      documentNumber: '1000000001',
      birthDate: '1994-07-18',
      status: AffiliateStatus.ACTIVE,
      phone: '+573163261619',
      email: 'sebastian@gmail.com',
    },
    {
      id: 'afi-002',
      name: 'Carlos',
      documentType: DocumentType.FOREIGNER_ID,
      documentNumber: '1000000002',
      birthDate: '2001-03-29',
      status: AffiliateStatus.INACTIVE,
      phone: '+573163261619',
      email: null,
    },
  ];

  findAll(status?: AffiliateStatus): Affiliate[] {
    if (status === undefined) {
      return this.affiliates;
    }
    return this.affiliates.filter((affiliate) => affiliate.status === status);
  }

  findOne(id: string) {
    return this.affiliates.find((affiliate) => affiliate.id === id);
  }

  create(data: CreateAffiliateDto): Affiliate {
    const exists = this.existsByDocument(
      data.documentType,
      data.documentNumber,
    );

    if (exists) {
      throw new ConflictException(
        'Ya existe un afiliado con este tipo y numero de documento',
      );
    }
    const affiliate: Affiliate = {
      id: randomUUID(),
      name: data.name,
      documentType: data.documentType,
      documentNumber: data.documentNumber,
      birthDate: data.birthDate,
      status: AffiliateStatus.ACTIVE,
      phone: data.phone,
      email: data.email ?? null,
    };

    this.affiliates.push(affiliate);

    return affiliate;
  }

  update(id: string, data: UpdateAffiliateDto): Affiliate | undefined {
    const affiliate = this.findOne(id);

    if (!affiliate) {
      return undefined;
    }

    if (data.name !== undefined) {
      affiliate.name = data.name;
    }
    if (data.email !== undefined) {
      affiliate.email = data.email;
    }
    if (data.phone !== undefined) {
      affiliate.phone = data.phone;
    }

    return affiliate;
  }

  remove(id: string): boolean {
    const index = this.affiliates.findIndex((affiliate) => affiliate.id === id);
    if (index === -1) {
      return false;
    }
    this.affiliates.splice(index, 1);

    return true;
  }

  private existsByDocument(
    documentType: DocumentType,
    documentNumber: string,
  ): boolean {
    return this.affiliates.some(
      (affiliate) =>
        affiliate.documentType === documentType &&
        affiliate.documentNumber === documentNumber,
    );
  }
}
