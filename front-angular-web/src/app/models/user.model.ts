export interface User {
  id: number;
  name: string;
  email: string;
  password?: string; // optionnel si besoin
  role: 'ADMIN' | 'USER';
}
