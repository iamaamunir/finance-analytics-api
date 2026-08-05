/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  NotFoundException,
  // NotFoundException,
  // UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from 'src/common/modules/jwt/jwt.service';
import { SaveTokenDto } from './token.dto';
import { TokenType } from 'generated/prisma/enums';
import { DatabaseService } from 'src/common/database/database.service';
import { ConfigService } from '@nestjs/config';
import ms from 'ms';

type JwtTokenPayload = {
  userId: string;
  type: TokenType;
  iat: number;
  exp: number;
};

@Injectable()
export class TokenService {
  constructor(
    private readonly configService: ConfigService,
    private readonly databaseService: DatabaseService,
    private readonly jwtService: JwtService,
  ) {}
  async saveToken(payload: SaveTokenDto) {
    return this.databaseService.token.create({
      data: {
        expiresAt: payload.expiresAt,
        token: payload.token,
        type: payload.type,
        blackList: payload.blackList,
        userId: payload.userId,
      },
    });
  }
  async generateAuthToken(userId: string) {
    const jwtExpiresIn = Number(this.configService.get('JWT_EXPIRES_IN'));
    // const now = new Date();
    // const jwtExpiresInTime = new Date(now.getTime() + jwtExpiresIn * 1000);

    const accessToken = this.jwtService.generateToken(
      { userId, type: TokenType.ACCESS },
      { expiresIn: jwtExpiresIn },
    );

    const jwtRefreshExpiresIn = this.configService.get(
      'JWT_REFRESH_EXPIRES_IN',
    );
    const accessExpiresAt = new Date(Date.now() + jwtExpiresIn * 1000);

    const refreshExpiresAt = new Date(Date.now() + ms(jwtRefreshExpiresIn));
    const refreshToken = this.jwtService.generateToken(
      { userId, type: TokenType.REFRESH },
      { expiresIn: jwtRefreshExpiresIn },
    );

    await this.saveToken({
      expiresAt: accessExpiresAt,
      token: accessToken,
      type: TokenType.ACCESS,
      blackList: false,
      userId: userId,
    });

    await this.saveToken({
      expiresAt: refreshExpiresAt,
      token: refreshToken,
      type: TokenType.REFRESH,
      userId: userId,
    });

    return {
      access: {
        token: accessToken,
        expires: accessExpiresAt,
      },
      refresh: {
        token: refreshToken,
        expires: refreshExpiresAt,
      },
    };
  }

  async verifyToken(token: string, type: TokenType) {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
    const payload = this.jwtService.verifyToken(token) as JwtTokenPayload;
    const tokenRecord = await this.databaseService.token.findFirst({
      where: {
        token,
        type,
        blackList: false,
        userId: payload.userId,
      },
    });

    if (!tokenRecord) {
      throw new NotFoundException('Token not found');
    }

    await this.databaseService.token.update({
      where: { token },
      data: { blackList: true },
    });

    return tokenRecord;
  }

  async deleteToken(token: string, blackList: boolean, tokenType: TokenType) {
    const tokenRecord = await this.databaseService.token.findFirst({
      where: {
        token,
        type: tokenType,
        blackList,
      },
    });

    if (!tokenRecord) throw new NotFoundException('Token not found');

    await this.databaseService.token.delete({
      where: { token },
    });

    return;
  }
}
