"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.exclude = exclude;
function exclude(user, keys) {
    for (const key of keys) {
        delete user[key];
    }
    return user;
}
//# sourceMappingURL=exclude-fields.js.map