import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';

import { UserService } from 'src/app/user/user.service';
import { TokenService } from 'src/lib/token/token.service';
import { RegisterUserDTO, LoginUserDTO } from './dto/auth.dto';
import { exclude } from 'src/common/utils/exclude-fields';
import { MailService } from 'src/common/mail/mail.service';
import * as crypto from 'crypto';
import { RedisService } from 'src/common/redis/redis.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name, { timestamp: true });

  constructor(
    private readonly userService: UserService,
    private readonly configService: ConfigService,
    private readonly tokenService: TokenService,
    private readonly mailService: MailService,
    private readonly redisService: RedisService,
  ) {}

  async sendVerificationEmailLink(userId: string, email: string) {
    const token = crypto.randomBytes(32).toString('hex');

    await this.redisService.set(`email_verification:${token}`, userId, 3600); // 1 hour expiration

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

    if (!userId) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    await this.userService.updateUser(userId, { isEmailVerified: true });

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

    await this.sendVerificationEmailLink(user.id, user.email);

    const token = await this.tokenService.generateAuthToken(user.id);

    await this.mailService.sendEmail(
      user.email,
      'Welcome to Personal Finance App',
      `<h1>Welcome ${user.firstName} ${user.lastName}</h1><p>Thank you for registering with us. Your account has been created successfully.</p>`,
    );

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
}
