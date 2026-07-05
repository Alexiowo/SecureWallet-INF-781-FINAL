import {
    Controller,
    Get,
    Req,
    UseGuards,
} from '@nestjs/common';

import { WalletsService } from './wallets.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { NotFoundException } from '@nestjs/common';
import { Post, Body } from '@nestjs/common';
import { TopupDto } from './dto/topup.dto';

@Controller('wallet')
export class WalletsController {

    constructor(
        private readonly walletsService: WalletsService,
    ) { }

    @Get()
    @UseGuards(JwtAuthGuard)
    async getWallet(
        @Req() req,
    ) {

        const wallet = await this.walletsService.findByUserId(
            req.user.sub,
        );

        if (!wallet) {
            throw new NotFoundException('Billetera no encontrada');
        }

        return {
            balance: Number(wallet.balance),
            user: {
                id: wallet.user.id,
                fullName: wallet.user.fullName,
                email: wallet.user.email,
            },
        };
    }
    @Post('topup')
    @UseGuards(JwtAuthGuard)
    async topup(
        @Req() req,
        @Body() dto: TopupDto,
    ) {

        const wallet = await this.walletsService.topup(
            req.user.sub,
            dto.amount,
            req.ip,
            req.headers['user-agent'],
        );

        return {
            message: 'Recarga realizada correctamente',
            balance: Number(wallet.balance),
        };
    }

}