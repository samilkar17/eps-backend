import { applyDecorators } from '@nestjs/common';
import { IsEmail, IsOptional, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

export function IsAffiliateEmail() {
  return applyDecorators(
    Transform(({ value }) => {
      if (typeof value !== 'string') {
        return value;
      }

      const email = value.trim();

      const atIndex = email.lastIndexOf('@');

      if (atIndex === -1) {
        return email;
      }

      const localPart = email.slice(0, atIndex);
      const domain = email.slice(atIndex + 1).toLowerCase();

      return `${localPart}@${domain}`;
    }),
    IsOptional(),

    IsEmail(
      {},
      {
        message: 'El correo electrónico no es válido',
      },
    ),

    MaxLength(254, {
      message: 'El correo electrónico no puede superar los 254 caracteres',
    }),
  );
}
