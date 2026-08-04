import { ConfigService } from '@nestjs/config';
import { UserService } from "../user/user.service";
import { TokenService } from "../../lib/token/token.service";
import { RegisterUserDTO, LoginUserDTO } from './dto/auth.dto';
export declare class AuthService {
    private readonly userService;
    private readonly configService;
    private readonly tokenService;
    private readonly logger;
    constructor(userService: UserService, configService: ConfigService, tokenService: TokenService);
    register(payload: RegisterUserDTO): Promise<{
        user: {
            hasPassword: boolean;
            email: string;
            firstName: string;
            lastName: string;
            phoneNumber: string | null;
            id: string;
            emailVerified: boolean;
            role: import("../../../generated/prisma/enums").Role;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            failedLoginAttempts: number;
            lockedUntil: Date | null;
            lastLoginAt: Date | null;
            twoFactorEnabled: boolean;
            twoFactorSecret: string | null;
        };
        token: {
            access: {
                token: string;
                expires: Date;
            };
            refresh: {
                token: string;
                expires: Date;
            };
        };
    }>;
    login(payload: LoginUserDTO): Promise<{
        user: {
            hasPassword: boolean;
            email: string;
            firstName: string;
            lastName: string;
            phoneNumber: string | null;
            id: string;
            emailVerified: boolean;
            role: import("../../../generated/prisma/enums").Role;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            failedLoginAttempts: number;
            lockedUntil: Date | null;
            lastLoginAt: Date | null;
            twoFactorEnabled: boolean;
            twoFactorSecret: string | null;
        };
        token: {
            access: {
                token: string;
                expires: Date;
            };
            refresh: {
                token: string;
                expires: Date;
            };
        };
    }>;
}
