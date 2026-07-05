import { Injectable, BadRequestException } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class RecaptchaService {

  async verify(token: string) {

    const secret = process.env.RECAPTCHA_SECRET;

    const response = await axios.post(
      'https://www.google.com/recaptcha/api/siteverify',
      null,
      {
        params: {
          secret,
          response: token,
        },
      },
    );

    if (!response.data.success) {
      throw new BadRequestException(
        'CAPTCHA inválido',
      );
    }

    return true;
  }

}