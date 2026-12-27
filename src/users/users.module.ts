import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UsersRepository } from './repositories/user.repository';
import { InMemoryUsersRepository } from './repositories/in-memory-users.repository';

@Module({
  providers: [
    UsersService,
    { provide: UsersRepository, 
      useClass: InMemoryUsersRepository 
    },
  ],
  controllers: [UsersController],
})
export class UsersModule {}
