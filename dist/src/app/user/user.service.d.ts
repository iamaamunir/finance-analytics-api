import { Prisma } from "../../../generated/prisma/client";
import { DatabaseService } from "../../common/database/database.service";
export declare class UserService {
    private readonly databaseService;
    constructor(databaseService: DatabaseService);
    createUser(createUserDto: Prisma.UserCreateInput): Promise<{
        email: string;
        firstName: string;
        lastName: string;
        phoneNumber: string | null;
        password: string;
        id: string;
        emailVerified: boolean;
        role: import("generated/prisma/client").Role;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        failedLoginAttempts: number;
        lockedUntil: Date | null;
        lastLoginAt: Date | null;
        twoFactorEnabled: boolean;
        twoFactorSecret: string | null;
    }>;
    findUserByEmail(email: string): Promise<{
        email: string;
        firstName: string;
        lastName: string;
        phoneNumber: string | null;
        password: string;
        id: string;
        emailVerified: boolean;
        role: import("generated/prisma/client").Role;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        failedLoginAttempts: number;
        lockedUntil: Date | null;
        lastLoginAt: Date | null;
        twoFactorEnabled: boolean;
        twoFactorSecret: string | null;
    } | null>;
}
