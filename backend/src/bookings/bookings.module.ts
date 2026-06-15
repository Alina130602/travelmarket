import { Module } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { ToursModule } from 'src/tours/tours.module';

@Module({
  imports: [ToursModule],
  controllers: [BookingsController],
  providers: [BookingsService],
})
export class BookingsModule {}
