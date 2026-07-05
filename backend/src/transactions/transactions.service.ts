import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Transaction } from './entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import * as crypto from 'crypto';


@Injectable()
export class TransactionsService {

    constructor(
        @InjectRepository(Transaction)
        private readonly transactionsRepository: Repository<Transaction>,
    ) { }

    async createTopup(
        user: User,
        amount: number,
        balanceAfter: number,
    ) {

        return this.createTransaction(

            user,

            null,

            'TOPUP',

            amount,

            balanceAfter,

            'Recarga de saldo',

        );

    }
    async createTransfer(

        user: User,

        type: string,

        amount: number,

        balanceAfter: number,

        counterparty: User | null,

    ) {

        const transaction = this.transactionsRepository.create({

            owner: user,

            counterparty,

            type,

            amount,

            balanceAfter,

            description: 'Transferencia',

            reference: crypto.randomUUID(),

            confirmed: false,

            status: 'PENDING',

        });

        return await this.transactionsRepository.save(
            transaction,
        );

    }
    async createTransaction(

        owner: User,

        counterparty: User | null,

        type: string,

        amount: number,

        balanceAfter: number,

        description: string,

    ) {

        const transaction =
            this.transactionsRepository.create({

                owner,

                counterparty,

                type,

                amount,

                balanceAfter,

                description,

                reference: crypto.randomUUID(),

            });

        return await this.transactionsRepository.save(
            transaction,
        );

    }
    async confirmTransaction(id: string) {


        const transaction =
            await this.transactionsRepository.findOne({

                where: { id },

            });

        if (!transaction) {

            throw new Error(
                'Transacción no encontrada',
            );

        }

        transaction.confirmed = true;

        transaction.status === "COMPLETED"
            

        transaction.confirmedAt = new Date();

        return await this.transactionsRepository.save(
            transaction,
        );

    }
    async findById(id: string) {

        return await this.transactionsRepository.findOne({

            where: {
                id,
            },

            relations: {

                owner: true,

                counterparty: true,

            },

        });

    }
    async save(transaction: Transaction) {

        return await this.transactionsRepository.save(
            transaction,
        );

    }
    async findByUser(userId: string) {

        return await this.transactionsRepository.find({

            where: {

                owner: {

                    id: userId,

                },

            },

            relations: {

                counterparty: true,

            },

            order: {

                createdAt: 'DESC',

            },

        });

    }

}