import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { EditProfileDto } from './dto/edit-profile.dto';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { ActiveUser } from 'src/auth/interfaces/active-user.interface';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Role } from 'src/generated/enums';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Создать пользователя (ADMIN)' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Список пользователей (ADMIN)' })
  findAll() {
    return this.usersService.findAll();
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Редактировать свой профиль' })
  async editProfile(
    @Body() dto: EditProfileDto,
    @CurrentUser() user: ActiveUser,
  ) {
    return await this.usersService.editProfile(user.userId, dto);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.USER)
  @ApiOperation({ summary: 'Получить пользователя по id' })
  findOne(@Param('id') id: string, @CurrentUser() user: ActiveUser) {
    if (user.role !== Role.ADMIN && user.userId !== id) {
      throw new ForbiddenException('Можно просматривать только свой профиль');
    }
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Обновить пользователя (ADMIN)' })
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Удалить пользователя (ADMIN)' })
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
