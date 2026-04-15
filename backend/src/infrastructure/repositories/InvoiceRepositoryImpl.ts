import { Repository } from 'typeorm';
import { IInvoiceRepository } from '../../domain/repositories/IInvoiceRepository';
import { Invoice, InvoiceStatus } from '../../domain/entities/Invoice';
import { InvoiceOrmEntity } from '../database/orm/InvoiceOrmEntity';

export class InvoiceRepositoryImpl implements IInvoiceRepository {
  constructor(private readonly repo: Repository<InvoiceOrmEntity>) {}

  private toDomain(orm: InvoiceOrmEntity): Invoice {
    return Invoice.create({
      id: orm.id,
      userId: orm.userId,
      subscriptionId: orm.subscriptionId,
      planId: orm.planId,
      amount: Number(orm.amount),
      status: orm.status as InvoiceStatus,
      issuedAt: orm.issuedAt,
      paidAt: orm.paidAt ?? undefined,
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
    });
  }

  async findById(id: string): Promise<Invoice | null> {
    const orm = await this.repo.findOneBy({ id });
    return orm ? this.toDomain(orm) : null;
  }

  async findByUserId(userId: string): Promise<Invoice[]> {
    const orms = await this.repo.findBy({ userId });
    return orms.map((o) => this.toDomain(o));
  }

  async findBySubscriptionId(subscriptionId: string): Promise<Invoice[]> {
    const orms = await this.repo.findBy({ subscriptionId });
    return orms.map((o) => this.toDomain(o));
  }

  async findAll(filters?: { status?: string; userId?: string }): Promise<Invoice[]> {
    const where: Partial<InvoiceOrmEntity> = {};
    if (filters?.status) where.status = filters.status;
    if (filters?.userId) where.userId = filters.userId;
    const orms = await this.repo.findBy(where);
    return orms.map((o) => this.toDomain(o));
  }

  async save(invoice: Invoice): Promise<void> {
    const orm = this.repo.create({
      id: invoice.id,
      userId: invoice.userId,
      subscriptionId: invoice.subscriptionId,
      planId: invoice.planId,
      amount: invoice.amount,
      status: invoice.status,
      issuedAt: invoice.issuedAt,
      paidAt: invoice.paidAt ?? null,
      createdAt: invoice.createdAt,
      updatedAt: invoice.updatedAt,
    });
    await this.repo.save(orm);
  }

  async update(invoice: Invoice): Promise<void> {
    await this.repo.update(invoice.id, {
      status: invoice.status,
      paidAt: invoice.paidAt ?? null,
      updatedAt: invoice.updatedAt,
    });
  }
}
