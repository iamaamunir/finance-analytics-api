"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenType = exports.BudgetPeriod = exports.TransactionType = exports.AccountType = exports.Role = void 0;
exports.Role = {
    USER: 'USER',
    ADMIN: 'ADMIN'
};
exports.AccountType = {
    CHECKING: 'CHECKING',
    SAVINGS: 'SAVINGS',
    CREDIT_CARD: 'CREDIT_CARD',
    CASH: 'CASH',
    INVESTMENT: 'INVESTMENT'
};
exports.TransactionType = {
    INCOME: 'INCOME',
    EXPENSE: 'EXPENSE'
};
exports.BudgetPeriod = {
    MONTHLY: 'MONTHLY',
    WEEKLY: 'WEEKLY',
    YEARLY: 'YEARLY'
};
exports.TokenType = {
    ACCESS: 'ACCESS',
    REFRESH: 'REFRESH',
    OTP: 'OTP',
    FORGOT_PASSWORD: 'FORGOT_PASSWORD',
    VERIFY_EMAIL: 'VERIFY_EMAIL'
};
//# sourceMappingURL=enums.js.map