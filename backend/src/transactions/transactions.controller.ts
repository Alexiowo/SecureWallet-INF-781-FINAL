import {
    Controller,
    Get,
    Req,
    UseGuards,
} from '@nestjs/common';

import { TransactionsService } from './transactions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('transactions')
export class TransactionsController {

    constructor(
        private readonly transactionsService: TransactionsService,
    ) { }
    @Get()
    @UseGuards(JwtAuthGuard)
    async history(@Req() req) {

        const transactions =
            await this.transactionsService.findByUser(
                req.user.sub,
            );

        return transactions.map(transaction => ({

            id: transaction.id,

            type: transaction.type,

            amount: Number(transaction.amount),

            balanceAfter: Number(transaction.balanceAfter),

            confirmed: transaction.confirmed,

            status: transaction.status,

            createdAt: transaction.createdAt,

            confirmedAt: transaction.confirmedAt,

            description: transaction.description,

            counterparty: transaction.counterparty
                ? {
                    id: transaction.counterparty.id,
                    fullName: transaction.counterparty.fullName,
                    email: transaction.counterparty.email,
                }
                : null,

        }));

    }
}