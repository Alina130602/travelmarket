import { IsDateString, IsEnum, IsOptional } from 'class-validator';

import { BookingStatus } from 'src/generated/enums';

export class FilterBookingDto {
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}
