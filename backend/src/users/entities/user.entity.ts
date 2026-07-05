import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
} from 'typeorm';
import { Role } from '../../common/enums/role.enum';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({
        length: 150,
    })
    fullName: string;

    @Column({
        unique: true,
        length: 20,
    })
    ci: string;

    @Column({
        unique: true,
    })
    email: string;

    @Column({
        unique: true,
        length: 20,
    })
    phone: string;

    @Column()
    password: string;

    @Column({
        type: 'enum',
        enum: Role,
        default: Role.USER,
    })
    role: Role;

    @Column({
        default: false,
    })
    mfaEnabled: boolean;

    @Column({
        nullable: true,
    })
    mfaSecret: string;

    @Column({
        default: 0,
    })
    failedAttempts: number;
    
    @Column({
        type: 'timestamp',
        nullable: true,
    })
    lockUntil: Date | null;

    @Column({
        default: false,
    })
    isBlocked: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}