import { PartialType, PickType } from '@nestjs/mapped-types';
import { CreateAffiliateDto } from './create-affiliate.dto';

export class UpdateAffiliateDto extends PartialType(
  PickType(CreateAffiliateDto, ['name', 'phone', 'email'] as const),
  {
    skipNullProperties: false,
  },
) {}
