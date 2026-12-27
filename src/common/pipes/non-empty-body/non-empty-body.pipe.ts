import {
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

@Injectable()
export class NonEmptyBodyPipe implements PipeTransform {
  transform(value: unknown): object {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      throw new BadRequestException(
        'El cuerpo de la peticion debe ser un objeto',
      );
    }

    const hasChanges = Object.values(value).some((item) => item !== undefined);

    if (!hasChanges) {
      throw new BadRequestException(
        'Debe proporcionar al menos un campo para actualizar',
      );
    }
    return value;
  }
}
