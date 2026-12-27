import { User } from "../interfaces/user.interface"


export class UserResponseDto{
  readonly id: string
  readonly name: string
  readonly email: string | null

  readonly phone: string
  readonly role: string
  readonly isActive: boolean

  constructor(user:User){
    this.id = user.id
    this.name = user.name
    this.email = user.email

    this.phone = user.phone
    this.role = user.role
    this.isActive = user.isActive
  }
}