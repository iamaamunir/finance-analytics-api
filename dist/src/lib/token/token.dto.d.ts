import { TokenType } from '../../../generated/prisma/enums';
export type SaveTokenDto = {
    token: string;
    expiresAt: string | Date;
    type: TokenType;
    userId: string;
    blackList?: boolean;
};
