import { Injectable } from '@nestjs/common';

import { UsersService } from '../users/users.service';
import { WalletsService } from '../wallets/wallets.service';
import { TransactionsService } from '../transactions/transactions.service';
import { BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Wallet } from '../wallets/entities/wallet.entity';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AuthService } from '../auth/auth.service';



@Injectable()
export class TransfersService {

    constructor(

        private readonly usersService: UsersService,

        private readonly walletsService: WalletsService,

        private readonly transactionsService: TransactionsService,

        private readonly auditLogsService: AuditLogsService,

        private readonly dataSource: DataSource,
        private readonly authService: AuthService,

    ) { }
    async transfer(
        senderId: string,
        recipient: string,
        amount: number,
    ) {

        const receiver =
            await this.usersService.findByEmailOrPhone(
                recipient,
            );

        if (!receiver) {
            throw new BadRequestException(
                'Usuario destinatario no existe',
            );
        }

        if (receiver.id === senderId) {
            throw new BadRequestException(
                'No puedes transferirte dinero a ti mismo',
            );
        }

        const sender =
            await this.usersService.findById(senderId);

        if (!sender) {
            throw new BadRequestException(
                'Usuario remitente no encontrado',
            );
        }

        const senderWallet =
            await this.walletsService.findByUser(sender);

        const receiverWallet =
            await this.walletsService.findByUser(receiver);

        if (!senderWallet || !receiverWallet) {
            throw new BadRequestException(
                'Billetera no encontrada',
            );
        }

        if (Number(senderWallet.balance) < amount) {
            throw new BadRequestException(
                'Saldo insuficiente',
            );
        }

        const transaction =
            await this.transactionsService.createTransaction(

                sender,

                receiver,

                'TRANSFER',

                amount,

                Number(senderWallet.balance),

                'Transferencia pendiente',

            );

        transaction.status = 'PENDING';
        transaction.confirmed = false;

        await this.transactionsService.save(transaction);

        return {

            message:
                'Transferencia pendiente de confirmación',

            transferId: transaction.id,

            recipient: receiver.fullName,

            amount,

        };


    }
    async confirmTransfer(
        id: string,
        userId: string,
        code?: string,
        ip?: string,
        userAgent?: string,
    ) {




        return await this.dataSource.transaction(async (manager) => {


            const transaction =
                await this.transactionsService.findById(id);


            if (!transaction) {
                throw new BadRequestException(
                    'Transferencia no encontrada',
                );
            }
            const user = await this.usersService.findById(userId);

            // Solo pedir MFA si el monto es mayor a 500 Bs.
            if (
                Number(transaction.amount) > 500 &&
                user?.mfaEnabled
            ) {

                if (!code) {

                    throw new BadRequestException(
                        'Las transferencias mayores a Bs. 500 requieren un código MFA.',
                    );

                }

                await this.authService.validateMfa(
                    userId,
                    code,
                );

            }

            if (transaction.confirmed) {
                throw new BadRequestException(
                    'La transferencia ya fue confirmada',
                );
            }
            if (!transaction.counterparty) {
                throw new BadRequestException(
                    'La transferencia no tiene destinatario',
                );
            }

            const senderWallet =
                await manager.getRepository(Wallet).findOne({

                    where: {
                        user: {
                            id: transaction.owner.id,
                        },
                    },

                    relations: {
                        user: true,
                    },

                    lock: {
                        mode: 'pessimistic_write',
                    },

                });

            const receiverWallet =
                await manager.getRepository(Wallet).findOne({

                    where: {
                        user: {
                            id: transaction.counterparty!.id,
                        },
                    },

                    relations: {
                        user: true,
                    },

                    lock: {
                        mode: 'pessimistic_write',
                    },

                });

            if (!senderWallet || !receiverWallet) {
                throw new BadRequestException(
                    'Billetera no encontrada',
                );
            }

            if (Number(senderWallet.balance) < Number(transaction.amount)) {
                throw new BadRequestException(
                    'Saldo insuficiente',
                );
            }

            senderWallet.balance =
                Number(senderWallet.balance) - Number(transaction.amount);

            receiverWallet.balance =
                Number(receiverWallet.balance) + Number(transaction.amount);

            await manager.save(senderWallet);
            await manager.save(receiverWallet);

            transaction.confirmed = true;
            transaction.status = 'COMPLETED';
            transaction.confirmedAt = new Date();

            await this.transactionsService.save(transaction);

            await this.auditLogsService.create(
                transaction.owner.id,
                transaction.owner.email,
                'TRANSFER',
                ip,
                userAgent,
            );

            return {
                message: 'Transferencia confirmada correctamente',
            };

        });

    }
}