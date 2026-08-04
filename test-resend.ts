// test-resend.ts
import { Resend } from 'resend';

const resend = new Resend('re_your_api_key_here');

resend.emails
  .send({
    from: 'onboarding@resend.dev', // Resend's test domain, works without verification
    to: 'your-own-email@gmail.com',
    subject: 'Test',
    html: '<p>test</p>',
  })
  .then(console.log)
  .catch(console.error);
