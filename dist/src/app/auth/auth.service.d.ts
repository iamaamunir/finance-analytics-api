import { ConfigService } from '@nestjs/config';
import { UserService } from "../user/user.service";
import { TokenService } from "../../lib/token/token.service";
import { RegisterUserDTO, LoginUserDTO } from './dto/auth.dto';
import { MailService } from "../../common/mail/mail.service";
import { RedisService } from "../../common/redis/redis.service";
import { DatabaseService } from "../../common/database/database.service";
export declare class AuthService {
    private readonly userService;
    private readonly configService;
    private readonly tokenService;
    private readonly mailService;
    private readonly redisService;
    private readonly databaseService;
    private readonly logger;
    constructor(userService: UserService, configService: ConfigService, tokenService: TokenService, mailService: MailService, redisService: RedisService, databaseService: DatabaseService);
    sendVerificationEmailLink(userId: string, email: string): Promise<void>;
    verifyEmail(token: string): Promise<void>;
    register(payload: RegisterUserDTO): Promise<{
        user: {
            hasPassword: boolean;
            id: string;
            email: string;
            emailVerified: boolean;
            firstName: string;
            lastName: string;
            phoneNumber: string | null;
            role: import("generated/prisma/enums").Role;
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
            id: string;
            email: string;
            emailVerified: boolean;
            firstName: string;
            lastName: string;
            phoneNumber: string | null;
            role: import("generated/prisma/enums").Role;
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
    refreshTokenAuth(refreshToken: string): Promise<{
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
    logout(refreshToken: string): Promise<void>;
}
