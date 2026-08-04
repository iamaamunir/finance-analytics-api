import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { MailService } from '../mail/mail.service';
import { UserModule } from '../user/user.module';
import { TokenModule } from 'src/lib/token/token.module';
import { MailModule } from '../mail/mail.module';

@Module({
  controllers: [AuthController],
  providers: [AuthService, MailService],
  imports: [UserModule, TokenModule, MailModule],
})
export class AuthModule {}
