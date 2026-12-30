import { User } from '../interfaces/user.interface';

export abstract class UserRepository {
  abstract findAll(): Promise<User[]>;

  abstract create(data: Omit<User, 'id'>): Promise<User>;

  abstract findById(id: string): Promise<User | null>;

  abstract update(
    id: string,
    data: Partial<Pick<User, 'name' | 'email' | 'phone'>>,
  ): Promise<User | null>;

  abstract remove(id: string): Promise<boolean>;
}
