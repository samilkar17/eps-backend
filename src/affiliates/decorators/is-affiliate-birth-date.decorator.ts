import { applyDecorators } from '@nestjs/common';
import { IsDateString, IsNotEmpty, Matches, Validate } from 'class-validator';
import { IsNotFutureDateConstraint } from '../validator/is-not-future-date.validator';

export function IsBirthDate() {
  return applyDecorators(
    IsNotEmpty({
      message: 'La fecha de nacimiento es obligatoria',
    }),
    Matches(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/, {
      message: 'La fecha debe tener el formato YYYY-MM-DD',
    }),
    IsDateString(
      { strict: true },
      {
        message: 'La fecha de nacimiento no es válida',
      },
    ),
    Validate(IsNotFutureDateConstraint)
  );
}
