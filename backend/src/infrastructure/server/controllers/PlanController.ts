import { Request, Response, NextFunction } from 'express';
import { GetPlansHandler } from '../../../application/plans/queries/GetPlansHandler';
import { GetPlanByIdHandler } from '../../../application/plans/queries/GetPlanByIdHandler';
import { CreatePlanHandler } from '../../../application/plans/commands/CreatePlanHandler';
import { UpdatePlanHandler } from '../../../application/plans/commands/UpdatePlanHandler';
import { DeletePlanHandler } from '../../../application/plans/commands/DeletePlanHandler';

export class PlanController {
  constructor(
    private readonly getPlansHandler: GetPlansHandler,
    private readonly getPlanByIdHandler: GetPlanByIdHandler,
    private readonly createPlanHandler: CreatePlanHandler,
    private readonly updatePlanHandler: UpdatePlanHandler,
    private readonly deletePlanHandler: DeletePlanHandler,
  ) {}

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const onlyActive = req.query.active === 'true';
      const plans = await this.getPlansHandler.execute({ onlyActive });
      res.json(plans.map((p) => p.toJSON()));
    } catch (err) { next(err); }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const plan = await this.getPlanByIdHandler.execute({ id: req.params.id });
      res.json(plan.toJSON());
    } catch (err) { next(err); }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const plan = await this.createPlanHandler.execute(req.body);
      res.status(201).json(plan.toJSON());
    } catch (err) { next(err); }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const plan = await this.updatePlanHandler.execute({ id: req.params.id, ...req.body });
      res.json(plan.toJSON());
    } catch (err) { next(err); }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.deletePlanHandler.execute({ id: req.params.id });
      res.status(204).send();
    } catch (err) { next(err); }
  };
}
