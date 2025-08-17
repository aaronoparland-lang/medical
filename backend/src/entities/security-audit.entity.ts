import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';
import { Role } from '../../common/enums/role.enum';

@Entity('security_audits')
export class SecurityAudit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  action: string;

  @Column()
  userId: string;

  @Column({
    type: 'enum',
    enum: Role,
  })
  userRole: Role;

  @Column({ nullable: true })
  targetId?: string;

  @Column({ nullable: true })
  targetType?: string;

  @Column()
  ipAddress: string;

  @Column({ type: 'jsonb', nullable: true })
  details?: Record<string, any>;

  @Column({
    type: 'enum',
    enum: ['success', 'failure'],
  })
  status: 'success' | 'failure';

  @Column()
  isSensitive: boolean;

  @CreateDateColumn()
  timestamp: Date;

  @Column({ type: 'jsonb', nullable: true })
  metadata?: {
    userAgent?: string;
    geoLocation?: {
      country?: string;
      city?: string;
      coordinates?: [number, number];
    };
    deviceInfo?: {
      type?: string;
      os?: string;
      browser?: string;
    };
  };
}
