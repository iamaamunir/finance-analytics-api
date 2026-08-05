import { JwtService } from "../../common/modules/jwt/jwt.service";
import { SaveTokenDto } from './token.dto';
import { TokenType } from "../../../generated/prisma/enums";
import { DatabaseService } from "../../common/database/database.service";
import { ConfigService } from '@nestjs/config';
export declare class TokenService {
    private readonly configService;
    private readonly databaseService;
    private readonly jwtService;
    constructor(configService: ConfigService, databaseService: DatabaseService, jwtService: JwtService);
    saveToken(payload: SaveTokenDto): Promise<{
        token: string;
        expiresAt: Date;
        blackList: boolean;
        type: TokenType;
        userId: string;
    }>;
    generateAuthToken(userId: string): Promise<{
        access: {
            token: string;
            expires: Date;
        };
        refresh: {
            token: string;
            expires: Date;
        };
    }>;
    verifyToken(token: string, type: TokenType): Promise<{
        token: string;
        expiresAt: Date;
        blackList: boolean;
        type: TokenType;
        userId: string;
    }>;
    deleteToken(token: string, blackList: boolean, tokenType: TokenType): Promise<void>;
}
