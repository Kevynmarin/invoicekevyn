import { ICommandHandler } from '../../shared/ICommandHandler';
import { IInvoiceRepository } from '../../../domain/repositories/IInvoiceRepository';
import { ISubscriptionRepository } from '../../../domain/repositories/ISubscriptionRepository';
import { Invoice } from '../../../domain/entities/Invoice';
import { NotFoundError, ConflictError } from '../../../domain/errors/DomainError';

export interface PayInvoiceCommand {
  invoiceId: string;
}

export class PayInvoiceHandler implements ICommandHandler<PayInvoiceCommand, Invoice> {
  constructor(
    private readonly invoiceRepository: IInvoiceRepository,
    private readonly subscriptionRepository: ISubscriptionRepository,
  ) {}

  async execute(command: PayInvoiceCommand): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findById(command.invoiceId);
    if (!invoice) throw new NotFoundError('Invoice', command.invoiceId);
    if (invoice.status !== 'pending') {
      throw new ConflictError(`Invoice is already '${invoice.status}'`);
    }

    // Mark invoice as paid
    invoice.markAsPaid();
    await this.invoiceRepository.update(invoice);

    // Activate the linked subscription
    const subscription = await this.subscriptionRepository.findById(invoice.subscriptionId);
    if (subscription && subscription.status === 'pending') {
      const now = new Date();
      subscription.activate(now);
      await this.subscriptionRepository.update(subscription);
    }

    return invoice;
  }
}
