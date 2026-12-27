export class InvalidBirthDateError extends Error {
  constructor(message: string) {
    super(message);

    this.name = 'InvalidBirthDateError';
  }
}