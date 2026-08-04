import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { Logger } from '@nestjs/common';

@Injectable()
export class MailService {
  private resend: Resend;
  private readonly logger = new Logger(MailService.name, { timestamp: true });
  constructor(private readonly configService: ConfigService) {
    this.resend = new Resend(this.configService.get<string>('RESEND_API_KEY'));
  }

  async sendEmail(to: string, subject: string, html: string) {
    try {
      const response = await this.resend.emails.send({
        from: 'onboarding@resend.dev',
        to,
        subject,
        html,
      });

      
      this.logger.log('Email sent successfully');
      return response;
    } catch (error) {
      this.logger.error('Error sending email:', error);
      throw new Error('Failed to send email');
    }
  }
}
