import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsInt,
  IsOptional,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ description: 'Product name', example: 'Wireless Mouse' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Stock keeping unit (unique)', example: 'WM-001' })
  @IsNotEmpty()
  @IsString()
  sku: string;

  @ApiProperty({ description: 'Unit price', example: 29.99 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({
    description: 'Product description',
    example: 'Ergonomic wireless mouse with USB receiver',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Initial stock quantity', example: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @ApiProperty({
    description: 'User ID who created this record',
    example: 'user-123',
  })
  @IsNotEmpty()
  @IsString()
  createdBy: string;
}
