import { JwtService as NestJwtService, JwtSignOptions } from '@nestjs/jwt';
export declare class JwtService {
    private readonly jwtService;
    constructor(jwtService: NestJwtService);
    generateToken(payload: Record<string, any>, options?: Pick<JwtSignOptions, 'expiresIn'>): string;
    verifyToken<T>(token: string): T;
}
