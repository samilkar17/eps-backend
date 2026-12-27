import { IsBoolean, IsEmail, IsNotEmpty, IsString } from "class-validator";


export class CreateUserDto{
@IsString()
  @IsNotEmpty()
  name!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;

  @IsString()
  @IsNotEmpty()
  phone!: string;

  @IsString()
  @IsNotEmpty()
  role!: string;

  @IsBoolean()
  isActive!: boolean;
}