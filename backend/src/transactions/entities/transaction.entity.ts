import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    CreateDateColumn,
} from 'typeorm';

import { User } from '../../users/entities/user.entity';

@Entity('transactions')
export class Transaction {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User)
    owner: User;

    @ManyToOne(() => User, {
        nullable: true,
    })
    counterparty: User | null;

    @Column()
    type: string;

    @Column({
        type: 'decimal',
        precision: 12,
        scale: 2,
    })
    amount: number;

    @Column({
        type: 'decimal',
        precision: 12,
        scale: 2,
    })
    balanceAfter: number;

    @Column({
        default: false,
    })
    confirmed: boolean;

    @Column({
        type: 'varchar',
        nullable: true,
    })
    status: string | null;

    @Column({
        type: 'timestamp',
        nullable: true,
    })
    confirmedAt: Date | null;

    @CreateDateColumn()
    createdAt: Date;

    @Column({
        type: 'varchar',
        nullable: true,
    })
    description: string | null;

    @Column({
        type: 'varchar',
        nullable: true,
    })
    reference: string | null;

}