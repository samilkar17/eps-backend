import { applyDecorators } from '@nestjs/common';
import { IsNotEmpty, IsString, Length, Matches } from 'class-validator';
import { CreateAffiliateDto } from '../dto/create-affiliate.dto';
import { DocumentType } from '../enums/document-type.enum';

export function IsDocumentNumber() {
  return applyDecorators(
    IsString({
      message: 'El número de documento debe ser un texto',
    }),
    IsNotEmpty({
      message: 'El número de documento es obligatorio',
    }),
    Length(6, 12, {
      message: 'El número de documento debe tener entre 6 y 12 caracteres',
    }),
    Matches(/^[0-9]+$/, {
      validateIf: (dto: CreateAffiliateDto) =>
        [
          DocumentType.CITIZENSHIP_CARD,
          DocumentType.IDENTITY_CARD,
          DocumentType.FOREIGNER_ID,
        ].includes(dto.documentType),
      message: 'El documento debe contener únicamente dígitos',
    }),
    Matches(/^[a-zA-Z0-9]+$/, {
      validateIf: (dto: CreateAffiliateDto) =>
        dto.documentType === DocumentType.PASSPORT,
      message: 'El pasaporte solo permite letras y dígitos',
    }),
  );
}
