import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';

import { UserService } from 'src/app/user/user.service';
import { TokenService } from 'src/lib/token/token.service';
import { RegisterUserDTO, LoginUserDTO } from './dto/auth.dto';
import { exclude } from 'src/common/utils/exclude-fields';
import { MailService } from '../mail/mail.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name, { timestamp: true });

  constructor(
    private readonly userService: UserService,
    private readonly configService: ConfigService,
    private readonly tokenService: TokenService,
    private readonly mailService: MailService,
  ) {}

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
