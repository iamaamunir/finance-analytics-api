import { RegisterUserDTO, LoginUserDTO } from './dto/auth.dto';
import { AuthService } from './auth.service';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(body: RegisterUserDTO): Promise<{
        user: {
            hasPassword: boolean;
            id: string;
            email: string;
            emailVerified: boolean;
            firstName: string;
            lastName: string;
            phoneNumber: string | null;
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
    login(body: LoginUserDTO): Promise<{
        user: {
            hasPassword: boolean;
            id: string;
            email: string;
            emailVerified: boolean;
            firstName: string;
            lastName: string;
            phoneNumber: string | null;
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
    verifyEmail(token: string): Promise<void>;
    refreshToken(refreshToken: string): Promise<{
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
