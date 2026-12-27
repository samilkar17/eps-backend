import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  Matches,
  MinLength,
  MaxLength,
} from 'class-validator';

export function IsAffiliateName() {
  return applyDecorators(
    Transform(({ value }) =>
      typeof value === 'string' ? value.trim().normalize('NFC') : value,
    ),
    IsString({
      message: 'El nombre debe ser un texto',
    }),
    IsNotEmpty({
      message: 'El nombre no puede estar vacío',
    }),
    MinLength(2, {
      message: 'El nombre debe tener mínimo 2 caracteres',
    }),
    MaxLength(100, {
      message: 'El nombre debe tener máximo 100 caracteres',
    }),
    Matches(/^\p{L}+(?:[ '’-]\p{L}+)*$/u, {
      message:
        'El nombre solo permite letras, espacios, guiones y apóstrofes entre palabras',
    }),
  );
}
