import { Invoice } from '../entities/Invoice';

export interface IInvoiceRepository {
  findById(id: string): Promise<Invoice | null>;
  findByUserId(userId: string): Promise<Invoice[]>;
  findBySubscriptionId(subscriptionId: string): Promise<Invoice[]>;
  findAll(filters?: { status?: string; userId?: string }): Promise<Invoice[]>;
  save(invoice: Invoice): Promise<void>;
  update(invoice: Invoice): Promise<void>;
}
