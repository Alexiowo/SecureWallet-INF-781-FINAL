import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Wallet } from './entities/wallet.entity';
import { User } from '../users/entities/user.entity';
import { NotFoundException } from '@nestjs/common';
import { TransactionsService } from '../transactions/transactions.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class WalletsService {

  constructor(

    @InjectRepository(Wallet)
    private readonly walletsRepository: Repository<Wallet>,

    private readonly transactionsService: TransactionsService,

    private readonly auditLogsService: AuditLogsService,

) {}
  async create(user: User): Promise<Wallet> {

    const wallet = this.walletsRepository.create({
      user,
      balance: 0,
    });

    return await this.walletsRepository.save(wallet);

  }
  async findByUser(user: User) {

    return await this.walletsRepository.findOne({

      where: {
        user: {
          id: user.id,
        },
      },

      relations: {
        user: true,
      },

    });

  }

  async save(wallet: Wallet) {

    return await this.walletsRepository.save(wallet);

  }
  async findByUserId(userId: string): Promise<Wallet | null> {

    return await this.walletsRepository.findOne({
      where: {
        user: {
          id: userId,
        },
      },
      relations: {
        user: true,
      },
    });

  }
  async topup(
    userId: string,
    amount: number,
    ip?: string,
    userAgent?: string,
  ) {

    const wallet = await this.findByUserId(userId);

    if (!wallet) {
      throw new NotFoundException(
        'Billetera no encontrada',
      );
    }

    wallet.balance =
      Number(wallet.balance) + amount;

    await this.walletsRepository.save(wallet);

    await this.transactionsService.createTopup(
      wallet.user,
      amount,
      Number(wallet.balance),
    );
    await this.auditLogsService.create(
      wallet.user.id,
      wallet.user.email,
      'TOPUP',
      ip,
      userAgent,
    );

    return wallet;
  }

}