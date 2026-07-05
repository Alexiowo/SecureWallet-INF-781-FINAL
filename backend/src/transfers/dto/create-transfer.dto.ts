import {
    IsString,
    IsNumber,
    Min,
    Max,
} from 'class-validator';

export class CreateTransferDto {

    @IsString()
    recipient: string;

    @IsNumber()
    @Min(1)
    @Max(5000)
    amount: number;

}