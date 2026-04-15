import { Repository } from 'typeorm';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { User } from '../../domain/entities/User';
import { UserOrmEntity } from '../database/orm/UserOrmEntity';

export class UserRepositoryImpl implements IUserRepository {
  constructor(private readonly repo: Repository<UserOrmEntity>) {}

  private toDomain(orm: UserOrmEntity): User {
    return User.create({
      id: orm.id,
      name: orm.name,
      email: orm.email,
      passwordHash: orm.passwordHash,
      role: orm.role as 'admin' | 'client',
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
    });
  }

  async findById(id: string): Promise<User | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? this.toDomain(orm) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const orm = await this.repo.findOneBy({ email });
    return orm ? this.toDomain(orm) : null;
  }

  async findAll(): Promise<User[]> {
    const orms = await this.repo.find();
    return orms.map((o) => this.toDomain(o));
  }

  async save(user: User): Promise<void> {
    const orm = this.repo.create({
      id: user.id,
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
    await this.repo.save(orm);
  }

  async update(user: User): Promise<void> {
    await this.repo.update(user.id, {
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
      role: user.role,
      updatedAt: user.updatedAt,
    });
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
