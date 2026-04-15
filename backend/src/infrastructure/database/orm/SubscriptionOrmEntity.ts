import {
  Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('subscriptions')
export class SubscriptionOrmEntity {
  @PrimaryColumn('varchar', { length: 36 })
  id!: string;

  @Column({ name: 'user_id', length: 36 })
  userId!: string;

  @Column({ name: 'plan_id', length: 36 })
  planId!: string;

  @Column({
    type: 'enum',
    enum: ['pending', 'active', 'expired', 'cancelled'],
    default: 'pending',
  })
  status!: string;

  @Column({ name: 'start_date', type: 'datetime' })
  startDate!: Date;

  @Column({ name: 'end_date', type: 'datetime' })
  endDate!: Date;

  @Column({ name: 'auto_renew', type: 'tinyint', default: 0 })
  autoRenew!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
