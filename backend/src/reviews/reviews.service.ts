import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { WriteReviewDto } from './dto/write-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createReviewDto: CreateReviewDto) {
    return this.prisma.review.create({
      data: createReviewDto,

      include: {
        user: true,
        tour: true,
      },
    });
  }

  async writeReview(userId: string, dto: WriteReviewDto) {
    return await this.prisma.review.create({
      data: {
        ...dto,
        userId,
      },
    });
  }

  async findAll() {
    return this.prisma.review.findMany({
      include: {
        user: true,
        tour: true,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findByTour(tourId: string, order: 'asc' | 'desc' = 'desc') {
    return this.prisma.review.findMany({
      where: {
        tourId,
      },

      include: {
        user: true,
      },

      orderBy: {
        createdAt: order,
      },
    });
  }

  async findOne(id: string) {
    const review = await this.prisma.review.findUnique({
      where: {
        id,
      },

      include: {
        user: true,
        tour: true,
      },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return review;
  }

  async update(id: string, updateReviewDto: UpdateReviewDto) {
    await this.findOne(id);

    return this.prisma.review.update({
      where: {
        id,
      },

      data: updateReviewDto,

      include: {
        user: true,
        tour: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.review.delete({
      where: {
        id,
      },
    });
  }
}
