import { Repository } from 'typeorm';
import { IPlanRepository } from '../../domain/repositories/IPlanRepository';
import { Plan, PlanFeatures, PlanTier } from '../../domain/entities/Plan';
import { PlanOrmEntity } from '../database/orm/PlanOrmEntity';

export class PlanRepositoryImpl implements IPlanRepository {
  constructor(private readonly repo: Repository<PlanOrmEntity>) {}

  private toDomain(orm: PlanOrmEntity): Plan {
    return Plan.create({
      id: orm.id,
      name: orm.name,
      tier: orm.tier as PlanTier,
      price: Number(orm.price),
      features: orm.features as PlanFeatures,
      isActive: orm.isActive,
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
    });
  }

  async findById(id: string): Promise<Plan | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? this.toDomain(orm) : null;
  }

  async findAll(onlyActive?: boolean): Promise<Plan[]> {
    const where = onlyActive ? { isActive: true } : {};
    const orms = await this.repo.findBy(where);
    return orms.map((o) => this.toDomain(o));
  }

  async save(plan: Plan): Promise<void> {
    const orm = this.repo.create({
      id: plan.id,
      name: plan.name,
      tier: plan.tier,
      price: plan.price,
      features: plan.features,
      isActive: plan.isActive,
      createdAt: plan.createdAt,
      updatedAt: plan.updatedAt,
    });
    await this.repo.save(orm);
  }

  async update(plan: Plan): Promise<void> {
    await this.repo.update(plan.id, {
      name: plan.name,
      tier: plan.tier,
      price: plan.price,
      features: plan.features,
      isActive: plan.isActive,
      updatedAt: plan.updatedAt,
    });
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
