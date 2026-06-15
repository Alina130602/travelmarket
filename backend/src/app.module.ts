import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProvidersModule } from './providers/providers.module';
import { CategoriesModule } from './categories/categories.module';
import { ToursModule } from './tours/tours.module';
import { BookingsModule } from './bookings/bookings.module';
import { ReviewsModule } from './reviews/reviews.module';
import { FileModule } from './file/file.module';
import { BootstrapModule } from './bootstrap/bootstrap.module';

@Module({
  imports: [
    PrismaModule,
    BootstrapModule,
    AuthModule,
    UsersModule,
    ProvidersModule,
    CategoriesModule,
    ToursModule,
    BookingsModule,
    ReviewsModule,
    FileModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
