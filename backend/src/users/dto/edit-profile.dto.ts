import {
  IsOptional,
  IsString,
  IsUrl,
  MinLength,
  MaxLength,
} from 'class-validator';

export class EditProfileDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  fullName: string;

  @IsOptional()
  avatarUrl?: string;

  @IsString()
  @MinLength(6)
  @MaxLength(100)
  password: string;
}
