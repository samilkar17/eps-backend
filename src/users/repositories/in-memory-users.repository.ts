import { Injectable } from '@nestjs/common';
import { UsersRepository } from './user.repository';
import { mockUsers } from '../../data/users.data';
import { User } from '../interfaces/user.interface';

@Injectable()
export class InMemoryUsersRepository extends UsersRepository {
  private readonly users: User[] = mockUsers.map((user) => ({ ...user }));

  async findById(id: string): Promise<User | null> {
    const user = this.users.find((user) => user.id === id);
    return user ?? null;
  }
}
