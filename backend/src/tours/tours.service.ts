import { Injectable } from '@nestjs/common';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { FilterTourDto } from './dto/filter-tour.dto';

@Injectable()
export class ToursService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createTourDto: CreateTourDto) {
    return await this.prisma.tour.create({
      data: createTourDto,
    });
  }

  async findWithFilter(searchTerm?: string, filter?: FilterTourDto) {
    return this.prisma.tour.findMany({
      where: {
        /*
         * Search
         */
        ...(searchTerm && {
          OR: [
            {
              title: {
                contains: searchTerm,
                mode: 'insensitive',
              },
            },
            {
              description: {
                contains: searchTerm,
                mode: 'insensitive',
              },
            },
            {
              location: {
                contains: searchTerm,
                mode: 'insensitive',
              },
            },
          ],
        }),

        /*
         * Categories
         */
        ...(filter?.categoryIds?.length && {
          categoryId: {
            in: filter.categoryIds,
          },
        }),

        /*
         * Price range
         */
        ...((filter?.minPrice || filter?.maxPrice) && {
          price: {
            ...(filter?.minPrice && {
              gte: filter.minPrice,
            }),

            ...(filter?.maxPrice && {
              lte: filter.maxPrice,
            }),
          },
        }),

        /*
         * Date range
         */
        ...(filter?.rangeDates && {
          AND: [
            ...(filter.rangeDates.start
              ? [
                  {
                    startDate: {
                      gte: new Date(filter.rangeDates.start),
                    },
                  },
                ]
              : []),

            ...(filter.rangeDates.end
              ? [
                  {
                    endDate: {
                      lte: new Date(filter.rangeDates.end),
                    },
                  },
                ]
              : []),
          ],
        }),
      },

      include: {
        category: true,
        provider: true,
      },

      orderBy: {
        startDate: 'asc',
      },
    });
  }

  async findAll() {
    return await this.prisma.tour.findMany({
      include: {
        category: true,
        provider: true,
      },

      orderBy: {
        startDate: 'asc',
      },
    });
  }

  async findOne(id: string) {
    return await this.prisma.tour.findUnique({
      where: { id },
    });
  }

  async update(id: string, updateTourDto: UpdateTourDto) {
    return await this.prisma.tour.update({
      where: { id },
      data: updateTourDto,
    });
  }

  async remove(id: string) {
    return await this.prisma.tour.delete({
      where: { id },
    });
  }
}
