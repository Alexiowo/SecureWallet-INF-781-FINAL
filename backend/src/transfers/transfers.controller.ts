import {
    Body,
    Controller,
    Param,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';


import { TransfersService } from './transfers.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateTransferDto } from './dto/create-transfer.dto';

@Controller('transfers')
export class TransfersController {

    constructor(
        private readonly transfersService: TransfersService,
    ) { }

    @Post()
    @UseGuards(JwtAuthGuard)
    async create(

        @Req() req,

        @Body() dto: CreateTransferDto,

    ) {

        return await this.transfersService.transfer(

            req.user.sub,

            dto.recipient,

            dto.amount,

        );

    }


@Post(':id/confirm')
@UseGuards(JwtAuthGuard)
async confirm(
    @Req() req,
    @Param('id') id: string,
    @Body() body: { code?: string },)
{
   return await this.transfersService.confirmTransfer(
    id,
    req.user.sub,
    body.code,
    req.ip,
    req.headers['user-agent'],
);
}
}