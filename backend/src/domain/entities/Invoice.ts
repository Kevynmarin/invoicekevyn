export type InvoiceStatus = 'pending' | 'paid' | 'void';

export interface InvoiceProps {
  id: string;
  userId: string;
  subscriptionId: string;
  planId: string;
  amount: number;
  status: InvoiceStatus;
  issuedAt: Date;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class Invoice {
  private constructor(private props: InvoiceProps) {}

  static create(props: InvoiceProps): Invoice {
    return new Invoice(props);
  }

  get id(): string { return this.props.id; }
  get userId(): string { return this.props.userId; }
  get subscriptionId(): string { return this.props.subscriptionId; }
  get planId(): string { return this.props.planId; }
  get amount(): number { return this.props.amount; }
  get status(): InvoiceStatus { return this.props.status; }
  get issuedAt(): Date { return this.props.issuedAt; }
  get paidAt(): Date | undefined { return this.props.paidAt; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }

  markAsPaid(): void {
    this.props.status = 'paid';
    this.props.paidAt = new Date();
    this.props.updatedAt = new Date();
  }

  void(): void {
    this.props.status = 'void';
    this.props.updatedAt = new Date();
  }

  toJSON() {
    return { ...this.props };
  }
}
