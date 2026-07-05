import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
} from 'typeorm';

@Entity('audit_logs')
export class AuditLog {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    userId: string;

    @Column()
    userEmail: string;

    @Column()
    event: string;

    @Column({
        nullable: true,
    })
    ip: string;

    @Column({
        nullable: true,
    })
    userAgent: string;

    @CreateDateColumn()
    createdAt: Date;
}