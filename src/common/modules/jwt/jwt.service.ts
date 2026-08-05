import { Injectable, UnauthorizedException } from '@nestjs/common';

import { JwtService as NestJwtService, JwtSignOptions } from '@nestjs/jwt';

@Injectable()
export class JwtService {
  constructor(private readonly jwtService: NestJwtService) {}
  generateToken(
    payload: Record<string, any>,
    options?: Pick<JwtSignOptions, 'expiresIn'>,
  ): string {
    return this.jwtService.sign(payload, { ...options, algorithm: 'HS256' });
  }

  verifyToken<T>(token: string): T {
    try {
      return this.jwtService.verify(token) as T;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
