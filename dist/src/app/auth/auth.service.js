"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const bcrypt = __importStar(require("bcryptjs"));
const enums_1 = require("../../../generated/prisma/enums");
const user_service_1 = require("../user/user.service");
const token_service_1 = require("../../lib/token/token.service");
const exclude_fields_1 = require("../../common/utils/exclude-fields");
const mail_service_1 = require("../../common/mail/mail.service");
const crypto = __importStar(require("crypto"));
const redis_service_1 = require("../../common/redis/redis.service");
const database_service_1 = require("../../common/database/database.service");
let AuthService = AuthService_1 = class AuthService {
    userService;
    configService;
    tokenService;
    mailService;
    redisService;
    databaseService;
    logger = new common_1.Logger(AuthService_1.name, { timestamp: true });
    constructor(userService, configService, tokenService, mailService, redisService, databaseService) {
        this.userService = userService;
        this.configService = configService;
        this.tokenService = tokenService;
        this.mailService = mailService;
        this.redisService = redisService;
        this.databaseService = databaseService;
    }
    async sendVerificationEmailLink(userId, email) {
        const token = crypto.randomBytes(32).toString('hex');
        await this.redisService.set(`email_verification:${token}`, userId, 3600);
        this.logger.log(`Verification token generated for user ${userId}: ${token}`);
        const verificationLink = `${this.configService.get('PROD_URL')}/auth/verify-email?token=${token}`;
        await this.mailService.sendEmail(email, 'Verify Your Email Address', `<h1>Email Verification</h1><p>Please click the link below to verify your email address:</p><a href="${verificationLink}">${verificationLink}</a>`);
        this.logger.log(`Verification email sent to ${email}`);
    }
    async verifyEmail(token) {
        const userId = await this.redisService.get(`email_verification:${token}`);
        console.log('userId', userId);
        if (!userId) {
            throw new common_1.BadRequestException('Invalid or expired verification token');
        }
        await this.userService.updateUser(userId, { emailVerified: true });
        await this.redisService.del(`email_verification:${token}`);
        this.logger.log(`Email verified for user ${userId}`);
    }
    async register(payload) {
        const { email, password, firstName, lastName, phoneNumber } = payload;
        const checkEmail = await this.userService.findUserByEmail(email);
        if (checkEmail) {
            throw new common_1.BadRequestException('Email already exists');
        }
        const hashedPassword = bcrypt.hashSync(password, +this.configService.get('PASSWORD_SALT_ROUNDS'));
        const user = await this.userService.createUser({
            email,
            password: hashedPassword,
            firstName,
            lastName,
            phoneNumber,
        });
        const token = await this.tokenService.generateAuthToken(user.id);
        await this.sendVerificationEmailLink(user.id, user.email);
        this.logger.log(`User registered successfully: ${user.id}`);
        return {
            user: {
                ...(0, exclude_fields_1.exclude)(user, ['password']),
                hasPassword: !!user.password,
            },
            token,
        };
    }
    async login(payload) {
        const { email, password } = payload;
        const user = await this.userService.findUserByEmail(email);
        if (!user) {
            throw new common_1.BadRequestException('Invalid email or password');
        }
        const isPasswordValid = bcrypt.compareSync(password, user.password);
        if (!isPasswordValid) {
            throw new common_1.BadRequestException('Invalid email or password');
        }
        const token = await this.tokenService.generateAuthToken(user.id);
        this.logger.log(`User logged in successfully: ${user.id}`);
        return {
            user: {
                ...(0, exclude_fields_1.exclude)(user, ['password']),
                hasPassword: !!user.password,
            },
            token,
        };
    }
    async refreshTokenAuth(refreshToken) {
        const refreshTokenPayload = await this.tokenService.verifyToken(refreshToken, enums_1.TokenType.REFRESH);
        if (!refreshTokenPayload) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const userId = refreshTokenPayload.userId;
        if (!userId) {
            throw new common_1.UnauthorizedException('User not found');
        }
        await this.tokenService.deleteToken(refreshToken, true, enums_1.TokenType.REFRESH);
        const token = await this.tokenService.generateAuthToken(userId);
        this.logger.log(`Token refreshed successfully for user: ${userId}`);
        return {
            token,
        };
    }
    async logout(refreshToken) {
        await this.tokenService.deleteToken(refreshToken, false, enums_1.TokenType.REFRESH);
        this.logger.log(`User logged out successfully`);
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_service_1.UserService,
        config_1.ConfigService,
        token_service_1.TokenService,
        mail_service_1.MailService,
        redis_service_1.RedisService,
        database_service_1.DatabaseService])
], AuthService);
//# sourceMappingURL=auth.service.js.map