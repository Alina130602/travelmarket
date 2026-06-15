import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // Делает модуль видимым везде
@Module({
  providers: [PrismaService],
  exports: [PrismaService], // Обязательно экспортируем, чтобы другие могли юзать
})
export class PrismaModule {}
