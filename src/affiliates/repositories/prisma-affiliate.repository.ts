import { Injectable } from '@nestjs/common';

import {
  Prisma,
  type Affiliate as PrismaAffiliate,
  type DocumentType as PrismaDocumentType,
} from '../../generated/prisma/client';

import { PrismaService } from '../../database/prisma/prisma.service';

import {
  AffiliateRepository,
  DuplicateAffiliateDocumentError,
} from './affiliates.repository';

import { Affiliate } from '../interfaces/affiliate.interface';
import { AffiliateStatus } from '../enums/affiliate-status.enum';
import { DocumentType } from '../enums/document-type.enum';

@Injectable()
export class PrismaAffiliateRepository extends AffiliateRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private toDomain(data: PrismaAffiliate): Affiliate {
    const documentTypes: Record<PrismaDocumentType, DocumentType> = {
      CC: DocumentType.CITIZENSHIP_CARD,
      TI: DocumentType.IDENTITY_CARD,
      CE: DocumentType.FOREIGNER_ID,
      PA: DocumentType.PASSPORT,
    };

    return {
      id: data.id,
      name: data.name,
      documentType: documentTypes[data.documentType],
      documentNumber: data.documentNumber,
      birthDate: data.birthDate.toISOString().slice(0, 10),
      status:
        data.status === 'ACTIVE'
          ? AffiliateStatus.ACTIVE
          : AffiliateStatus.INACTIVE,
      phone: data.phone,
      email: data.email,
    };
  }

  async findAll(status?: AffiliateStatus): Promise<Affiliate[]> {
    const affiliates = await this.prisma.affiliate.findMany({
      where: status
        ? {
            status: status === AffiliateStatus.ACTIVE ? 'ACTIVE' : 'INACTIVE',
          }
        : undefined,
    });

    return affiliates.map((affiliate) => this.toDomain(affiliate));
  }

  async findById(id: string): Promise<Affiliate | null> {
    const affiliate = await this.prisma.affiliate.findUnique({
      where: { id },
    });

    return affiliate ? this.toDomain(affiliate) : null;
  }

  async findByDocument(
    documentType: DocumentType,
    documentNumber: string,
  ): Promise<Affiliate | null> {
    const affiliate = await this.prisma.affiliate.findUnique({
      where: {
        documentType_documentNumber: {
          documentType,
          documentNumber,
        },
      },
    });

    return affiliate ? this.toDomain(affiliate) : null;
  }

  async create(data: Omit<Affiliate, 'id'>): Promise<Affiliate> {
    try {
      const affiliate = await this.prisma.affiliate.create({
        data: {
          name: data.name,
          documentType: data.documentType,
          documentNumber: data.documentNumber,
          birthDate: new Date(`${data.birthDate}T00:00:00.000Z`),
          status:
            data.status === AffiliateStatus.ACTIVE ? 'ACTIVE' : 'INACTIVE',
          phone: data.phone,
          email: data.email,
        },
      });

      return this.toDomain(affiliate);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new DuplicateAffiliateDocumentError(
          'Ya existe un afiliado con ese documento',
        );
      }

      throw error;
    }
  }

  async update(
    id: string,
    data: Partial<Pick<Affiliate, 'name' | 'email' | 'phone'>>,
  ): Promise<Affiliate | null> {
    try {
      const affiliate = await this.prisma.affiliate.update({
        where: { id },
        data: {
          name: data.name,
          phone: data.phone,
          email: data.email,
        },
      });

      return this.toDomain(affiliate);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return null;
      }

      throw error;
    }
  }

  async remove(id: string): Promise<boolean> {
    const result = await this.prisma.affiliate.deleteMany({
      where: { id },
    });

    return result.count > 0;
  }
}
