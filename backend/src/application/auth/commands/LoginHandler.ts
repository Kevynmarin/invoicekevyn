import bcrypt from 'bcryptjs';
import { ICommandHandler } from '../../shared/ICommandHandler';
import { LoginCommand, LoginResult } from './LoginCommand';
import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { UnauthorizedError } from '../../../domain/errors/DomainError';
import { JwtService } from '../../shared/JwtService';

export class LoginHandler implements ICommandHandler<LoginCommand, LoginResult> {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async execute(command: LoginCommand): Promise<LoginResult> {
    const user = await this.userRepository.findByEmail(command.email);
    if (!user) throw new UnauthorizedError('Invalid credentials');

    const valid = await bcrypt.compare(command.password, user.passwordHash);
    if (!valid) throw new UnauthorizedError('Invalid credentials');

    const token = this.jwtService.sign({ id: user.id, role: user.role });

    return {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }
}
