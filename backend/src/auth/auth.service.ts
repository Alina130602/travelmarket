import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { UsersService } from 'src/users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  private async getTokens(userId: string, email: string, role: string) {
    const jwtPayload = { sub: userId, email, role };

    const token = await this.jwtService.signAsync(jwtPayload, {
      secret: process.env.JWT_ACCESS_SECRET || 'ACCESS_SECRET',
      expiresIn: '30d',
    });

    return token;
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Неверный логин или пароль');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Неверный логин или пароль');
    }

    const token = await this.getTokens(user.id, user.email, user.role);

    return {
      role: user.role,
      token,
    };
  }

  async register(registerDto: RegisterDto) {
    const { email } = registerDto;

    const existUser = await this.usersService.findByEmail(email);

    if (existUser) {
      throw new ConflictException('Пользователь с таким email уже существует');
    }

    const newUser: CreateUserDto = registerDto;

    const user = await this.usersService.create(newUser);

    if (!user) throw new InternalServerErrorException();

    const token = await this.getTokens(user.id, user.email, user.role);

    return {
      role: user.role,
      token,
    };
  }
}
