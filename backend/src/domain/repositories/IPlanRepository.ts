import { Plan } from '../entities/Plan';

export interface IPlanRepository {
  findById(id: string): Promise<Plan | null>;
  findAll(onlyActive?: boolean): Promise<Plan[]>;
  save(plan: Plan): Promise<void>;
  update(plan: Plan): Promise<void>;
  delete(id: string): Promise<void>;
}
