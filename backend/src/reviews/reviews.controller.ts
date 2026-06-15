import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { WriteReviewDto } from './dto/write-review.dto';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { ActiveUser } from 'src/auth/interfaces/active-user.interface';
import { Role } from 'src/generated/enums';

@ApiTags('reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post('write')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.USER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Написать отзыв на тур' })
  writeReview(@Body() dto: WriteReviewDto, @CurrentUser() user: ActiveUser) {
    return this.reviewsService.writeReview(user.userId, dto);
  }

  @Get('tour/:tourId/:order')
  @ApiOperation({ summary: 'Отзывы тура (order: asc | desc)' })
  findByTour(
    @Param('tourId') tourId: string,
    @Param('order') order: 'asc' | 'desc',
  ) {
    return this.reviewsService.findByTour(tourId, order);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Список отзывов (ADMIN)' })
  findAll() {
    return this.reviewsService.findAll();
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Создать отзыв (ADMIN)' })
  create(@Body() createReviewDto: CreateReviewDto) {
    return this.reviewsService.create(createReviewDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить отзыв по id' })
  findOne(@Param('id') id: string) {
    return this.reviewsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Обновить отзыв (ADMIN)' })
  update(@Param('id') id: string, @Body() updateReviewDto: UpdateReviewDto) {
    return this.reviewsService.update(id, updateReviewDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Удалить отзыв (ADMIN)' })
  remove(@Param('id') id: string) {
    return this.reviewsService.remove(id);
  }
}
