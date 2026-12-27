export interface User {
  id: string;
  name: string;
  email: string | null;
  password: string;
  phone: string;
  role: string;
  isActive: boolean;
}
