import { Module } from '@nestjs/common';

import { TransfersController } from './transfers.controller';
import { TransfersService } from './transfers.service';

import { UsersModule } from '../users/users.module';
import { WalletsModule } from '../wallets/wallets.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { AuthModule } from '../auth/auth.module';

@Module({

    imports: [

        UsersModule,

        WalletsModule,

        TransactionsModule,
        AuditLogsModule,
        AuthModule,

    ],

    controllers: [

        TransfersController,

    ],

    providers: [

        TransfersService,

    ],

})
export class TransfersModule {}