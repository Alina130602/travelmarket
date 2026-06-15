import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumberString,
  IsString,
  MaxLength,
  MinLength,
  ArrayMinSize,
  IsOptional,
} from 'class-validator';

export class CreateTourDto {
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title: string;

  @IsString()
  @MinLength(10)
  description: string;

  @IsNumberString()
  price: string;

  @IsString()
  @MinLength(2)
  @MaxLength(255)
  location: string;

  @IsOptional()
  mainImage: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  images: string[];

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsString()
  @IsNotEmpty()
  categoryId: string;

  @IsString()
  @IsNotEmpty()
  providerId: string;
}
