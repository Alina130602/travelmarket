import { IsEnum, IsOptional, IsString } from 'class-validator';

import { BookingStatus } from 'src/generated/enums';

export class CreateBookingDto {
  @IsString()
  userId: string;

  @IsString()
  tourId: string;

  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;
}
