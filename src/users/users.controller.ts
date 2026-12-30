import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { NonEmptyBodyPipe } from '../common/pipes/non-empty-body/non-empty-body.pipe';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.usersService.findAll();

    return users.map((user) => new UserResponseDto(user));
  }

  @Get(':userId')
  async findOne(
    @Param('userId', ParseUUIDPipe) id: string,
  ): Promise<UserResponseDto> {
    const user = await this.usersService.findOne(id);

    if (!user) {
      throw new NotFoundException(`No existe el usuario: ${id}`);
    }

    return new UserResponseDto(user);
  }

  @Post()
  async create(@Body() body: CreateUserDto): Promise<UserResponseDto> {
    const user = await this.usersService.create({
      ...body,
      email: body.email ?? null,
    });

    return new UserResponseDto(user);
  }

  @Patch(':userId')
  async update(
    @Param('userId', ParseUUIDPipe) id: string,
    @Body(NonEmptyBodyPipe) body: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const user = await this.usersService.update(id, body);

    if (!user) {
      throw new NotFoundException(`No existe el usuario: ${id}`);
    }
    return new UserResponseDto(user);
  }

  @Delete(':userId')
  @HttpCode(204)
  async remove(@Param('userId', ParseUUIDPipe) id: string): Promise<void> {
    const removed = await this.usersService.remove(id);

    if (!removed) {
      throw new NotFoundException(`No existe el usuario: ${id}`);
    }
  }
}
