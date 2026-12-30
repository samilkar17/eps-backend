import { AffiliateStatus } from '../enums/affiliate-status.enum';
import { DocumentType } from '../enums/document-type.enum';
import { Affiliate } from '../interfaces/affiliate.interface';


export class DuplicateAffiliateDocumentError extends Error{}

export abstract class AffiliateRepository {
  abstract findAll(status?: AffiliateStatus): Promise<Affiliate[]>;

  abstract findById(id: string): Promise<Affiliate | null>;

  abstract findByDocument(
    documentType: DocumentType,
    documentNumber: string,
  ): Promise<Affiliate | null>;

  abstract create(data: Omit<Affiliate, 'id'>): Promise<Affiliate>;

  abstract update(
    id: string,
    data: Partial<Pick<Affiliate, 'name' | 'email' | 'phone'>>,
  ): Promise<Affiliate | null>;

  abstract remove(id: string): Promise<boolean>;
}
