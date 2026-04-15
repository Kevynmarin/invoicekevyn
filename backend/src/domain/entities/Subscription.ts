import { ValidationError } from '../errors/DomainError';

export type SubscriptionStatus = 'pending' | 'active' | 'expired' | 'cancelled';

export interface SubscriptionProps {
  id: string;
  userId: string;
  planId: string;
  status: SubscriptionStatus;
  startDate: Date;
  endDate: Date;
  autoRenew: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Subscription {
  private constructor(private props: SubscriptionProps) {}

  static create(props: SubscriptionProps): Subscription {
    if (props.endDate <= props.startDate) {
      throw new ValidationError('End date must be after start date');
    }
    return new Subscription(props);
  }

  get id(): string { return this.props.id; }
  get userId(): string { return this.props.userId; }
  get planId(): string { return this.props.planId; }
  get status(): SubscriptionStatus { return this.props.status; }
  get startDate(): Date { return this.props.startDate; }
  get endDate(): Date { return this.props.endDate; }
  get autoRenew(): boolean { return this.props.autoRenew; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  /** Días restantes hasta el vencimiento */
  daysUntilExpiry(): number {
    const diff = this.props.endDate.getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / 86400000));
  }

  /** True si vence en los próximos N días */
  isExpiringSoon(withinDays = 7): boolean {
    return this.props.status === 'active' && this.daysUntilExpiry() <= withinDays;
  }

  enableAutoRenew(): void {
    this.props.autoRenew = true;
    this.props.updatedAt = new Date();
  }

  disableAutoRenew(): void {
    this.props.autoRenew = false;
    this.props.updatedAt = new Date();
  }

  isActive(): boolean {
    return this.props.status === 'active' && new Date() <= this.props.endDate;
  }

  activate(paidAt: Date): void {
    const durationMs = this.props.endDate.getTime() - this.props.startDate.getTime();
    this.props.startDate = paidAt;
    this.props.endDate = new Date(paidAt.getTime() + durationMs);
    this.props.status = 'active';
    this.props.updatedAt = paidAt;
  }

  expire(): void {
    this.props.status = 'expired';
    this.props.updatedAt = new Date();
  }

  cancel(): void {
    this.props.status = 'cancelled';
    this.props.updatedAt = new Date();
  }

  toJSON() {
    return { ...this.props };
  }
}
