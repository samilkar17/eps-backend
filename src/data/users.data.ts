import { User } from "../users/interfaces/user.interface";


export const mockUsers: User[] = [
  {
    id:'user-001',
    name: 'Camila Restrepo',
    email: 'camila.restrepo@example.com',
    password: 'ChangeMe!2026',
    phone: '+57 310 452 8891',
    role: 'admin',
    isActive: true,
  },
  {
    id:'user-002',
    name: 'Andrés Martínez',
    email: 'andres.martinez@example.com',
    password: 'ChangeMe!2026',
    phone: '+57 315 679 1204',
    role: 'doctor',
    isActive: true,
  },
  {
    id:'user-003',
    name: 'Valentina Gómez',
    email: 'valentina.gomez@example.com',
    password: 'ChangeMe!2026',
    phone: '+57 300 918 3340',
    role: 'affiliate',
    isActive: false,
  },
  {
    id:'user-004',
    name: 'Mateo Herrera',
    email: 'mateo.herrera@example.com',
    password: 'ChangeMe!2026',
    phone: '+57 318 204 7715',
    role: 'support',
    isActive: true,
  },
]