import { ConfigService } from '@nestjs/config';
export declare class MailService {
    private readonly configService;
    private resend;
    private readonly logger;
    constructor(configService: ConfigService);
    sendEmail(to: string, subject: string, html: string): Promise<import("resend").CreateEmailResponse>;
}
