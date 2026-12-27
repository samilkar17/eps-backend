import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { AffiliateStatus } from '../../enums/affiliate-status.enum';

@Injectable()
export class AffiliateStatusPipe implements PipeTransform {
  transform(value: unknown): AffiliateStatus | undefined {
    if (value === undefined) {
      return undefined;
    }
    if (
      value === AffiliateStatus.ACTIVE ||
      value === AffiliateStatus.INACTIVE
    ) {
      return value;
    }

    throw new BadRequestException(
      'El filtro status debe ser activo o inactivo',
    );
  }
}
