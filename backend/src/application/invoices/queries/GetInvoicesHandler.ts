import { IQueryHandler } from '../../shared/ICommandHandler';
import { IInvoiceRepository } from '../../../domain/repositories/IInvoiceRepository';
import { Invoice } from '../../../domain/entities/Invoice';

export interface GetInvoicesQuery {
  userId?: string;
  status?: string;
}

export class GetInvoicesHandler implements IQueryHandler<GetInvoicesQuery, Invoice[]> {
  constructor(private readonly invoiceRepository: IInvoiceRepository) {}

  async execute(query: GetInvoicesQuery): Promise<Invoice[]> {
    return this.invoiceRepository.findAll({ userId: query.userId, status: query.status });
  }
}
