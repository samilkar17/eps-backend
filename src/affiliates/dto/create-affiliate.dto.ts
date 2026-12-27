import { IsEnum } from 'class-validator';
import { IsAffiliateName } from '../decorators/is-affiliate-name.decorator';
import { DocumentType } from '../enums/document-type.enum';
import { IsDocumentNumber } from '../decorators/is-affiliate-document-number.decorator';
import { IsBirthDate } from '../decorators/is-affiliate-birth-date.decorator';
import { IsAffiliatePhone } from '../decorators/is-affiliate-phone.decorator';
import { IsAffiliateEmail } from '../decorators/is-affiliate-email.decorator';

export class CreateAffiliateDto {
  @IsAffiliateName()
  name!: string;

  @IsEnum(DocumentType, {
    message: 'El tipo de documento debe ser CC, TI, CE, PA',
  })
  documentType!: DocumentType;

  @IsDocumentNumber()
  documentNumber!: string;

  @IsBirthDate()
  birthDate!: string

  @IsAffiliatePhone()
  phone!:string

  @IsAffiliateEmail()
  email?:string | null
}
