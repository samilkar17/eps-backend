import {
  Body,
  Controller,
  NotFoundException,
  Param,
  Patch,
} from '@nestjs/common';
import { NonEmptyBodyPipe } from '../common/pipes/non-empty-body/non-empty-body.pipe';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}
  @Patch(':userId')
  async update(
    @Param('userId') id: string,
    @Body(NonEmptyBodyPipe) body: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const user = await this.usersService.update(id, body);

    if (!user) {
      throw new NotFoundException(`No existe el usuario: ${id}`);
    }
    return new UserResponseDto(user);
  }
}
