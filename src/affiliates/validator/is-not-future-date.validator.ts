import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  isDateString,
} from 'class-validator';
import { getTodayInColombia } from '../../utils/colombia-date.utils';

const colombiaDateFormatter = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Bogota',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

@ValidatorConstraint({
  name: 'isNotFutureDate',
  async: false,
})
export class IsNotFutureDateConstraint
  implements ValidatorConstraintInterface
{
  validate(value: unknown): boolean {
    if (
      typeof value !== 'string' ||
      !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) ||
      !isDateString(value, { strict: true })
    ) {
      return true;
    }

   const today = getTodayInColombia();

    return value <= today;
  }

  defaultMessage(): string {
    return 'La fecha de nacimiento no puede ser futura';
  }
}