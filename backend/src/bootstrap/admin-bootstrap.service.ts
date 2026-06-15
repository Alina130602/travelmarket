import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { Role } from 'src/generated/enums';
import { UsersService } from 'src/users/users.service';
import { retry } from 'src/prisma/retry';

@Injectable()
export class AdminBootstrapService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminBootstrapService.name);

  constructor(private readonly usersService: UsersService) {}

  async onApplicationBootstrap() {
    await retry(() => this.ensureAdminUser(), {
      label: 'admin bootstrap',
      attempts: 5,
      delayMs: 1000,
    });
  }

  async ensureAdminUser() {
    const email = process.env.ADMIN_EMAIL ?? 'admin@example.com';
    const password = process.env.ADMIN_PASSWORD ?? 'changeme';
    const fullName = process.env.ADMIN_FULL_NAME ?? 'Admin';

    const existing = await this.usersService.findByEmail(email);

    if (existing) {
      if (existing.role !== Role.ADMIN) {
        this.logger.warn(
          `Пользователь ${email} уже существует, но роль не ADMIN`,
        );
      } else {
        this.logger.log(`Админ ${email} уже существует`);
      }
      return;
    }

    await this.usersService.create({
      email,
      password,
      fullName,
      role: Role.ADMIN,
    });

    this.logger.log(`Создан админ: ${email}`);
  }
}
