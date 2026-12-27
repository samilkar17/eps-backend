import { User } from "../interfaces/user.interface";


export abstract class UsersRepository{
  abstract findById(id: string): Promise <User | null>
}