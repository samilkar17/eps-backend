import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { AffiliatesService } from './affiliates.service';
import { NonEmptyBodyPipe } from '../common/pipes/non-empty-body/non-empty-body.pipe';
import { AffiliateStatusPipe } from './pipes/affiliate-status/affiliate-status.pipe';
import { CreateAffiliateDto } from './dto/create-affiliate.dto';
import { UpdateAffiliateDto } from './dto/update-affiliate.dto';
import { AffiliateStatus } from './enums/affiliate-status.enum';
import { AffiliateResponseDto } from './dto/affiliate-response.dto';

@Controller('affiliates')
export class AffiliatesController {
  constructor(private readonly affiliatesService: AffiliatesService) {}

@Get()
async findAll(
  @Query('status', AffiliateStatusPipe) status?: AffiliateStatus,
): Promise<AffiliateResponseDto[]> {
  const affiliates = await this.affiliatesService.findAll(status);

  return affiliates.map(
    (affiliate) => new AffiliateResponseDto(affiliate),
  );
}

@Get(':affiliateId')
async findOne(
  @Param('affiliateId', ParseUUIDPipe) id: string,
): Promise<AffiliateResponseDto> {
  const affiliate = await this.affiliatesService.findOne(id);

  if (!affiliate) {
    throw new NotFoundException(`No existe el afiliado: ${id}`);
  }

  return new AffiliateResponseDto(affiliate);
}

@Post()
async create(
  @Body() body: CreateAffiliateDto,
): Promise<AffiliateResponseDto> {
  const affiliate = await this.affiliatesService.create(body);

  return new AffiliateResponseDto(affiliate);
}

@Patch(':affiliateId')
async update(
  @Param('affiliateId', ParseUUIDPipe) id: string,
  @Body(NonEmptyBodyPipe) body: UpdateAffiliateDto,
): Promise<AffiliateResponseDto> {
  const affiliate = await this.affiliatesService.update(id, body);

  if (!affiliate) {
    throw new NotFoundException(`No existe el afiliado: ${id}`);
  }

  return new AffiliateResponseDto(affiliate);
}

@Delete(':affiliateId')
@HttpCode(204)
async remove(
  @Param('affiliateId', ParseUUIDPipe) id: string,
): Promise<void> {
  const removed = await this.affiliatesService.remove(id);

  if (!removed) {
    throw new NotFoundException(`No existe el afiliado: ${id}`);
  }
}
}
