import { getTodayInColombia } from '../../utils/colombia-date.utils';
import { AffiliateStatus } from '../enums/affiliate-status.enum';
import { DocumentType } from '../enums/document-type.enum';
import { Affiliate } from '../interfaces/affiliate.interface';

import { differenceInYears, parseISO } from 'date-fns';

export class AffiliateResponseDto {
  readonly id: string;
  readonly name: string;
  readonly documentType: DocumentType;
  readonly documentNumber: string;
  readonly birthDate: string;
  readonly age: number;
  readonly status: AffiliateStatus;
  readonly phone: string;
  readonly email: string | null;

  constructor(affiliate: Affiliate) {
    this.id = affiliate.id;
    this.name = affiliate.name;
    this.documentType = affiliate.documentType;
    this.documentNumber = affiliate.documentNumber;
    this.birthDate = affiliate.birthDate;
    this.age = this.calculateAge(affiliate.birthDate);
    this.status = affiliate.status;
    this.phone = affiliate.phone;
    this.email = affiliate.email;
  }
  private calculateAge(birthDate: string): number {
    const today = parseISO(getTodayInColombia());
    const dateOfBirth = parseISO(birthDate);

    return differenceInYears(today, dateOfBirth);
  }
}
