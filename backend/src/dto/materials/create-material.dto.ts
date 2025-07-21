
// src/dto/materials/create-material.dto.ts
import { IsString, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';

export class CreateMaterialDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  description: string;

  @IsString()
  @IsNotEmpty()
  contentType: string;
  
  @IsNumber()
  @IsOptional()
  unitId?: number;
}