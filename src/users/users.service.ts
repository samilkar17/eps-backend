import { Injectable } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './interfaces/user.interface';
import { UserRepository } from './repositories/user.repository';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UserRepository) {}

  create(data: Omit<User, 'id'>): Promise<User> {
    return this.usersRepository.create(data);
  }

  findAll(): Promise<User[]> {
    return this.usersRepository.findAll();
  }

  findOne(id: string): Promise<User | null> {
    return this.usersRepository.findById(id);
  }

  update(id: string, data: UpdateUserDto): Promise<User | null> {
    return this.usersRepository.update(id, data);
  }

  remove(id: string): Promise<boolean> {
    return this.usersRepository.remove(id);
  }
}
