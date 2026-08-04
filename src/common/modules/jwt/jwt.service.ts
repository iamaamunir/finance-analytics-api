import { Injectable } from '@nestjs/common';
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
}
