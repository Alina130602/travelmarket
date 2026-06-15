import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProviderDto } from './dto/create-provider.dto';
import { UpdateProviderDto } from './dto/update-provider.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ProvidersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createProviderDto: CreateProviderDto) {
    return this.prisma.provider.create({
      data: createProviderDto,
    });
  }
  async findAll() {
    return this.prisma.provider.findMany({
      include: {
        tours: true,
      },

      orderBy: {
        name: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const provider = await this.prisma.provider.findUnique({
      where: {
        id,
      },

      include: {
        tours: true,
      },
    });

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    return provider;
  }

  async update(id: string, updateProviderDto: UpdateProviderDto) {
    await this.findOne(id);

    return this.prisma.provider.update({
      where: {
        id,
      },

      data: updateProviderDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.provider.delete({
      where: {
        id,
      },
    });
  }
}
