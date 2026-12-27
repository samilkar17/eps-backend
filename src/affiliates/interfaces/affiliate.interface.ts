import { AffiliateStatus } from '../enums/affiliate-status.enum';
import { DocumentType } from '../enums/document-type.enum';

export interface Affiliate {
  id: string;
  name: string;
  documentType: DocumentType;
  documentNumber: string;
  birthDate: string;
  status: AffiliateStatus;
  phone: string;
  email: string | null;
  address?: string;
}
