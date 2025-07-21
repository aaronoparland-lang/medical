import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, CreateDateColumn, UpdateDateColumn, JoinTable } from 'typeorm';
import { User } from './user.entity';
import { Permission } from './permission.entity';

@Entity('roles')
export class Role {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true })
    name: string;

    @Column({ nullable: true })
    description: string;

    @Column({ type: 'boolean', default: true })
    is_active: boolean;

    @Column({ nullable: true })
    color: string;

    @Column({ type: 'int', nullable: true })
    hierarchy_level: number;

    @Column({ type: 'jsonb', nullable: true })
    metadata: {
        description: string;
        usage_stats?: {
            user_count: number;
            last_used: Date;
        };
    };

    @ManyToMany(() => User, user => user.roles, {
        cascade: true
    })
    users: User[];

    @ManyToMany(() => Permission, permission => permission.roles, {
        cascade: true
    })
    @JoinTable({
        name: 'role_permissions',
        joinColumn: {
            name: 'role_id',
            referencedColumnName: 'id'
        },
        inverseJoinColumn: {
            name: 'permission_id',
            referencedColumnName: 'id'
        }
    })
    permissions: Permission[];

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
} 