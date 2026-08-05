"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenService = void 0;
const common_1 = require("@nestjs/common");
const jwt_service_1 = require("../../common/modules/jwt/jwt.service");
const enums_1 = require("../../../generated/prisma/enums");
const database_service_1 = require("../../common/database/database.service");
const config_1 = require("@nestjs/config");
const ms_1 = __importDefault(require("ms"));
let TokenService = class TokenService {
    configService;
    databaseService;
    jwtService;
    constructor(configService, databaseService, jwtService) {
        this.configService = configService;
        this.databaseService = databaseService;
        this.jwtService = jwtService;
    }
    async saveToken(payload) {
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
    async generateAuthToken(userId) {
        const jwtExpiresIn = Number(this.configService.get('JWT_EXPIRES_IN'));
        const accessToken = this.jwtService.generateToken({ userId, type: enums_1.TokenType.ACCESS }, { expiresIn: jwtExpiresIn });
        const jwtRefreshExpiresIn = this.configService.get('JWT_REFRESH_EXPIRES_IN');
        const accessExpiresAt = new Date(Date.now() + jwtExpiresIn * 1000);
        const refreshExpiresAt = new Date(Date.now() + (0, ms_1.default)(jwtRefreshExpiresIn));
        const refreshToken = this.jwtService.generateToken({ userId, type: enums_1.TokenType.REFRESH }, { expiresIn: jwtRefreshExpiresIn });
        await this.saveToken({
            expiresAt: accessExpiresAt,
            token: accessToken,
            type: enums_1.TokenType.ACCESS,
            blackList: false,
            userId: userId,
        });
        await this.saveToken({
            expiresAt: refreshExpiresAt,
            token: refreshToken,
            type: enums_1.TokenType.REFRESH,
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
    async verifyToken(token, type) {
        const payload = this.jwtService.verifyToken(token);
        const tokenRecord = await this.databaseService.token.findFirst({
            where: {
                token,
                type,
                blackList: false,
                userId: payload.userId,
            },
        });
        if (!tokenRecord) {
            throw new common_1.NotFoundException('Token not found');
        }
        await this.databaseService.token.update({
            where: { token },
            data: { blackList: true },
        });
        return tokenRecord;
    }
    async deleteToken(token, blackList, tokenType) {
        const tokenRecord = await this.databaseService.token.findFirst({
            where: {
                token,
                type: tokenType,
                blackList,
            },
        });
        if (!tokenRecord)
            throw new common_1.NotFoundException('Token not found');
        await this.databaseService.token.delete({
            where: { token },
        });
        return;
    }
};
exports.TokenService = TokenService;
exports.TokenService = TokenService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        database_service_1.DatabaseService,
        jwt_service_1.JwtService])
], TokenService);
//# sourceMappingURL=token.service.js.map