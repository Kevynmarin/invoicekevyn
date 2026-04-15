import {
  Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('plans')
export class PlanOrmEntity {
  @PrimaryColumn('varchar', { length: 36 })
  id!: string;

  @Column({ length: 100 })
  name!: string;

  @Column({ type: 'enum', enum: ['bronze', 'silver', 'gold'] })
  tier!: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price!: number;

  @Column({ type: 'json' })
  features!: object;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
