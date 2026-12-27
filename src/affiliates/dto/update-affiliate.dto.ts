import { PartialType, PickType ,OmitType} from '@nestjs/mapped-types';
import { CreateAffiliateDto } from './create-affiliate.dto';

export class UpdateAffiliateDto extends OmitType(
  CreateAffiliateDto,
  [
    'documentType',
    'documentNumber',
    'birthDate',
  ] as const,
) {}