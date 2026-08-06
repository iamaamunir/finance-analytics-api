import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { RegisterUserDTO, LoginUserDTO } from './dto/auth.dto';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() body: RegisterUserDTO) {
    return await this.authService.register(body);
  }

  @Post('login')
  async login(@Body() body: LoginUserDTO) {
    return await this.authService.login(body);
  }

  @Get('verify-email')
  verifyEmail(@Query('token') token: string) {
    console.log('token', token);
    return this.authService.verifyEmail(token);
  }

  @Post('refresh-token')
  async refreshToken(@Body('refreshToken') refreshToken: string) {
    return await this.authService.refreshTokenAuth(refreshToken);
  }

  @Post('logout')
  async logout(@Body('refreshToken') refreshToken: string) {
    return await this.authService.logout(refreshToken);
  }
}
