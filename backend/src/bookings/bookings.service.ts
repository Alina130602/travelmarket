import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';

import { ToursService } from 'src/tours/tours.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { FilterBookingDto } from './dto/filter-booking.dto';

@Injectable()
export class BookingsService {
  constructor(
    private readonly toursServcice: ToursService,
    private readonly prisma: PrismaService,
  ) {}

  async bookTour(userId: string, tourId: string) {
    const tour = await this.toursServcice.findOne(tourId);

    if (!tour) throw new NotFoundException('Tour is not exist');

    return await this.prisma.booking.create({
      data: { tourId, userId },
    });
  }

  async findAllWithFilter(filter: FilterBookingDto) {
    return this.prisma.booking.findMany({
      where: {
        /*
         * Status filter
         */
        ...(filter.status && {
          status: filter.status,
        }),

        /*
         * CreatedAt range filter
         */
        ...((filter.startDate || filter.endDate) && {
          createdAt: {
            ...(filter.startDate && {
              gte: new Date(filter.startDate),
            }),

            ...(filter.endDate && {
              lte: new Date(filter.endDate),
            }),
          },
        }),
      },

      include: {
        user: true,
        tour: true,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async booksByUser(userId: string) {
    return await this.prisma.booking.findMany({
      where: { userId },
    });
  }

  async create(createBookingDto: CreateBookingDto) {
    return this.prisma.booking.create({
      data: createBookingDto,

      include: {
        user: true,
        tour: true,
      },
    });
  }

  async findAll() {
    return this.prisma.booking.findMany({
      include: {
        user: true,
        tour: true,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: {
        id,
      },

      include: {
        user: true,
        tour: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return booking;
  }

  async update(id: string, updateBookingDto: UpdateBookingDto) {
    await this.findOne(id);

    return this.prisma.booking.update({
      where: {
        id,
      },

      data: updateBookingDto,

      include: {
        user: true,
        tour: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.booking.delete({
      where: {
        id,
      },
    });
  }
}
