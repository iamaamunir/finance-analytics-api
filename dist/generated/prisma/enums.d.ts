export declare const Role: {
    readonly USER: "USER";
    readonly ADMIN: "ADMIN";
};
export type Role = (typeof Role)[keyof typeof Role];
export declare const AccountType: {
    readonly CHECKING: "CHECKING";
    readonly SAVINGS: "SAVINGS";
    readonly CREDIT_CARD: "CREDIT_CARD";
    readonly CASH: "CASH";
    readonly INVESTMENT: "INVESTMENT";
};
export type AccountType = (typeof AccountType)[keyof typeof AccountType];
export declare const TransactionType: {
    readonly INCOME: "INCOME";
    readonly EXPENSE: "EXPENSE";
};
export type TransactionType = (typeof TransactionType)[keyof typeof TransactionType];
export declare const BudgetPeriod: {
    readonly MONTHLY: "MONTHLY";
    readonly WEEKLY: "WEEKLY";
    readonly YEARLY: "YEARLY";
};
export type BudgetPeriod = (typeof BudgetPeriod)[keyof typeof BudgetPeriod];
export declare const TokenType: {
    readonly ACCESS: "ACCESS";
    readonly REFRESH: "REFRESH";
    readonly OTP: "OTP";
    readonly FORGOT_PASSWORD: "FORGOT_PASSWORD";
    readonly VERIFY_EMAIL: "VERIFY_EMAIL";
};
export type TokenType = (typeof TokenType)[keyof typeof TokenType];
