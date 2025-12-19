
import { PartialType } from '@nestjs/mapped-types';
import { CreateFinancialEntityDto } from './create-financial-entity.dto';

export class UpdateFinancialEntityDto extends PartialType(CreateFinancialEntityDto) {}
