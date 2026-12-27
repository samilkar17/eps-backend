import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsMobilePhone, IsNotEmpty, IsString } from 'class-validator';

export function IsAffiliatePhone() {
  return applyDecorators(
    Transform(({ value }) => {
      if (typeof value !== 'string') {
        return value;
      }
      const phone = value.trim();

      if (/^\d{10}$/.test(phone)) {
        return `+57${phone}`;
      }
      return phone;
    }),
    IsString({
      message: 'El teléfono debe ser una cadena de texto',
    }),
    IsNotEmpty({
      message: 'El teléfono es obligatorio',
    }),
    IsMobilePhone(
      'es-CO',
      { strictMode: true },
      {
        message: 'El teléfono debe ser un celular colombiano válido',
      },
    ),
  );
}
