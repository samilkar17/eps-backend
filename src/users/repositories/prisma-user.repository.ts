import { Injectable } from '@nestjs/common';
import { UserRepository } from './user.repository';
import { User } from '../interfaces/user.interface';
import { PrismaService } from '../../database/prisma/prisma.service';
import { Prisma, type User as PrismaUser } from '../../generated/prisma/client';

@Injectable()
export class PrismaUserRepository extends UserRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async create(data: Omit<User, 'id'>): Promise<User> {
    const user = await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
        isActive: data.isActive,
      },
    });

    return this.toDomain(user);
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    return user ? this.toDomain(user) : null;
  }

  async findAll(): Promise<User[]> {
    const users = await this.prisma.user.findMany();

    return users.map((user) => this.toDomain(user));
  }

  async update(
    id: string,
    data: Partial<Pick<User, 'name' | 'email' | 'phone'>>,
  ): Promise<User | null> {
    try {
      const user = await this.prisma.user.update({
        where: { id },
        data: {
          name: data.name,
          email: data.email,
          phone: data.phone,
        },
      });

      return this.toDomain(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return null;
      }

      throw error;
    }
  }

  async remove(id: string): Promise<boolean> {
    const result = await this.prisma.user.deleteMany({
      where: { id },
    });

    return result.count > 0;
  }

  private toDomain(user: PrismaUser): User {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
    };
  }
}
