import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { TokenType } from 'generated/prisma/enums';
import { UserService } from 'src/app/user/user.service';
import { TokenService } from 'src/lib/token/token.service';
import { RegisterUserDTO, LoginUserDTO } from './dto/auth.dto';
import { exclude } from 'src/common/utils/exclude-fields';
import { MailService } from 'src/common/mail/mail.service';
import * as crypto from 'crypto';
import { RedisService } from 'src/common/redis/redis.service';
import { DatabaseService } from 'src/common/database/database.service';
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name, { timestamp: true });

  constructor(
    private readonly userService: UserService,
    private readonly configService: ConfigService,
    private readonly tokenService: TokenService,
    private readonly mailService: MailService,
    private readonly redisService: RedisService,
    private readonly databaseService: DatabaseService,
  ) {}

  async sendVerificationEmailLink(userId: string, email: string) {
    const token = crypto.randomBytes(32).toString('hex');

    await this.redisService.set(`email_verification:${token}`, userId, 3600); // 1 hour expiration

    this.logger.log(
      `Verification token generated for user ${userId}: ${token}`,
    );

    const verificationLink = `${this.configService.get(
      'PROD_URL',
    )}/auth/verify-email?token=${token}`;

    await this.mailService.sendEmail(
      email,
      'Verify Your Email Address',
      `<h1>Email Verification</h1><p>Please click the link below to verify your email address:</p><a href="${verificationLink}">${verificationLink}</a>`,
    );

    this.logger.log(`Verification email sent to ${email}`);
  }

  async verifyEmail(token: string) {
    const userId = await this.redisService.get(`email_verification:${token}`);
    console.log('userId', userId);

    if (!userId) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    await this.userService.updateUser(userId, { emailVerified: true });

    await this.redisService.del(`email_verification:${token}`);

    this.logger.log(`Email verified for user ${userId}`);
  }

  async register(payload: RegisterUserDTO) {
    const { email, password, firstName, lastName, phoneNumber } = payload;
    // check if email exists
    const checkEmail = await this.userService.findUserByEmail(email);

    if (checkEmail) {
      throw new BadRequestException('Email already exists');
    }

    const hashedPassword = bcrypt.hashSync(
      password,
      +this.configService.get('PASSWORD_SALT_ROUNDS'),
    );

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
        ...exclude(user, ['password']),
        hasPassword: !!user.password,
      },
      token,
    };
  }

  async login(payload: LoginUserDTO) {
    const { email, password } = payload;

    const user = await this.userService.findUserByEmail(email);

    if (!user) {
      throw new BadRequestException('Invalid email or password');
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);

    if (!isPasswordValid) {
      throw new BadRequestException('Invalid email or password');
    }

    const token = await this.tokenService.generateAuthToken(user.id);

    this.logger.log(`User logged in successfully: ${user.id}`);

    return {
      user: {
        ...exclude(user, ['password']),
        hasPassword: !!user.password,
      },
      token,
    };
  }

  async refreshTokenAuth(refreshToken: string) {
    const refreshTokenPayload = await this.tokenService.verifyToken(
      refreshToken,
      TokenType.REFRESH,
    );

    if (!refreshTokenPayload) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const userId = refreshTokenPayload.userId;

    if (!userId) {
      throw new UnauthorizedException('User not found');
    }

    await this.tokenService.deleteToken(refreshToken, true, TokenType.REFRESH);

    const token = await this.tokenService.generateAuthToken(userId);

    this.logger.log(`Token refreshed successfully for user: ${userId}`);

    return {
      token,
    };
  }

  async logout(refreshToken: string) {
    await this.tokenService.deleteToken(refreshToken, false, TokenType.REFRESH);

    this.logger.log(`User logged out successfully`);
  }
}
