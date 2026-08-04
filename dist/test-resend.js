"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const resend_1 = require("resend");
const resend = new resend_1.Resend('re_your_api_key_here');
resend.emails
    .send({
    from: 'onboarding@resend.dev',
    to: 'your-own-email@gmail.com',
    subject: 'Test',
    html: '<p>test</p>',
})
    .then(console.log)
    .catch(console.error);
//# sourceMappingURL=test-resend.js.map