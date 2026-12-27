import { InvalidBirthDateError } from '../errors/invalid-birth-date.error';
import { isValid, parseISO } from 'date-fns';

export class BirthDate {
  private readonly value: string;

  constructor(value: string) {
    if (
      typeof value !== 'string' ||
      !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value)
    ) {
      throw new InvalidBirthDateError(
        'La fecha debe tener el formato YYYY-MM-DD',
      );
    }

    if (!isValid(parseISO(value))) {
      throw new InvalidBirthDateError('La fecha de nacimiento no es válida');
    }

    this.value = value;
  }
  getValue(): string {
    return this.value;
  }
}
