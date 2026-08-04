import { Module } from '@nestjs/common';
import { TokenService } from './token.service';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from 'src/common/modules/jwt/jwt.module';

@Module({
  providers: [TokenService],
  exports: [TokenService],
  imports: [ConfigModule, JwtModule],
})
export class TokenModule {}
