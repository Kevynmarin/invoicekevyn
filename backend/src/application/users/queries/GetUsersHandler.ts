import { IQueryHandler } from '../../shared/ICommandHandler';
import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { User } from '../../../domain/entities/User';

export interface GetUsersQuery {}

export class GetUsersHandler implements IQueryHandler<GetUsersQuery, User[]> {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(_query: GetUsersQuery): Promise<User[]> {
    return this.userRepository.findAll();
  }
}
