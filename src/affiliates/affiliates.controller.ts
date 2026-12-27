import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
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
  findAll(
    @Query('status', AffiliateStatusPipe) status?: AffiliateStatus,
  ): AffiliateResponseDto[] {
    const affiliates = this.affiliatesService.findAll(status);

    return affiliates.map((affiliate) => new AffiliateResponseDto(affiliate));
  }

  @Get(':affiliateId')
  findOne(@Param('affiliateId') id: string): AffiliateResponseDto {
    const affiliate = this.affiliatesService.findOne(id);

    if (!affiliate) {
      throw new NotFoundException(`No existe el afiliado: ${id}`);
    }
    return new AffiliateResponseDto(affiliate);
  }

  @Post()
  create(
    @Body()
    body: CreateAffiliateDto,
  ): AffiliateResponseDto {
    const affiliate = this.affiliatesService.create(body);
    return new AffiliateResponseDto(affiliate);
  }

  @Patch(':affiliateId')
  update(
    @Param('affiliateId') id: string,
    @Body(NonEmptyBodyPipe) body: UpdateAffiliateDto,
  ): AffiliateResponseDto {
    const affiliate = this.affiliatesService.update(id, body);

    if (!affiliate) {
      throw new NotFoundException(`No existe el afiliado: ${id}`);
    }
    return new AffiliateResponseDto(affiliate);
  }

  @Delete(':affiliateId')
  @HttpCode(204)
  remove(@Param('affiliateId') id: string): void {
    const removed = this.affiliatesService.remove(id);
    if (!removed) {
      throw new NotFoundException(`No existe el afiliado: ${id}`);
    }
  }
}
