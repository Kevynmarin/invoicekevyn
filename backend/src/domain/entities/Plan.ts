export type PlanTier = 'bronze' | 'silver' | 'gold';

export interface PlanFeatures {
  maxUsers: number;
  storageGB: number;
  supportLevel: 'basic' | 'standard' | 'premium';
  apiAccess: boolean;
  customReports: boolean;
}

export interface PlanProps {
  id: string;
  name: string;
  tier: PlanTier;
  price: number;
  features: PlanFeatures;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Plan {
  private constructor(private readonly props: PlanProps) {}

  static create(props: PlanProps): Plan {
    return new Plan(props);
  }

  get id(): string { return this.props.id; }
  get name(): string { return this.props.name; }
  get tier(): PlanTier { return this.props.tier; }
  get price(): number { return this.props.price; }
  get features(): PlanFeatures { return this.props.features; }
  get isActive(): boolean { return this.props.isActive; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  toJSON() {
    return { ...this.props };
  }
}
