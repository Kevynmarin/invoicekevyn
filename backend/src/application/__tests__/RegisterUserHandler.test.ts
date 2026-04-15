import { RegisterUserHandler } from '../auth/commands/RegisterUserHandler';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { JwtService } from '../shared/JwtService';
import { ConflictError } from '../../domain/errors/DomainError';
import { User } from '../../domain/entities/User';

const mockUserRepo = (): jest.Mocked<IUserRepository> => ({
  findById: jest.fn(),
  findByEmail: jest.fn(),
  findAll: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
});

describe('RegisterUserHandler', () => {
  const jwtService = new JwtService('test_secret', '1d');

  it('registers a new user and returns token', async () => {
    const repo = mockUserRepo();
    repo.findByEmail.mockResolvedValue(null);
    repo.save.mockResolvedValue();

    const handler = new RegisterUserHandler(repo, jwtService);
    const result = await handler.execute({
      name: 'Kevin',
      email: 'kevin@test.com',
      password: 'password123',
    });

    expect(result.email).toBe('kevin@test.com');
    expect(result.token).toBeDefined();
    expect(repo.save).toHaveBeenCalledTimes(1);
  });

  it('throws ConflictError if email already exists', async () => {
    const repo = mockUserRepo();
    repo.findByEmail.mockResolvedValue(
      User.create({
        id: '1', name: 'Existing', email: 'kevin@test.com',
        passwordHash: 'hash', role: 'client',
        createdAt: new Date(), updatedAt: new Date(),
      }),
    );

    const handler = new RegisterUserHandler(repo, jwtService);
    await expect(
      handler.execute({ name: 'Kevin', email: 'kevin@test.com', password: 'pass' }),
    ).rejects.toThrow(ConflictError);
  });
});
