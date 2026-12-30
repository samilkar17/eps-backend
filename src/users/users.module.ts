import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UserRepository } from './repositories/user.repository';
import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports:[DatabaseModule],
  providers: [
    UsersService,
    { provide: UserRepository,
      useClass:PrismaUserRepository
    },
  ],
  controllers: [UsersController],
})
export class UsersModule {}
