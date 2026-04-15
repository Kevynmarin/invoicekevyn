export interface RegisterUserCommand {
  name: string;
  email: string;
  password: string;
  role?: 'admin' | 'client';
}

export interface RegisterUserResult {
  id: string;
  name: string;
  email: string;
  role: string;
  token: string;
}
