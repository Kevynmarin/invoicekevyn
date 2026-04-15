import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { ICommandHandler } from '../../shared/ICommandHandler';
import { RegisterUserCommand, RegisterUserResult } from './RegisterUserCommand';
import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { User } from '../../../domain/entities/User';
import { ConflictError } from '../../../domain/errors/DomainError';
import { JwtService } from '../../shared/JwtService';

export class RegisterUserHandler
  implements ICommandHandler<RegisterUserCommand, RegisterUserResult>
{
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async execute(command: RegisterUserCommand): Promise<RegisterUserResult> {
    const existing = await this.userRepository.findByEmail(command.email);
    if (existing) {
      throw new ConflictError(`Email '${command.email}' is already registered`);
    }

    const passwordHash = await bcrypt.hash(command.password, 10);
    const now = new Date();

    const user = User.create({
      id: uuidv4(),
      name: command.name,
      email: command.email,
      passwordHash,
      role: command.role ?? 'client',
      createdAt: now,
      updatedAt: now,
    });

    await this.userRepository.save(user);

    const token = this.jwtService.sign({ id: user.id, role: user.role });

    return { id: user.id, name: user.name, email: user.email, role: user.role, token };
  }
}
