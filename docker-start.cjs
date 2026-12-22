// Demo-only credentials. Signing keys are unique to each container start.
const { randomBytes } = require('node:crypto');
process.env.DEMO_ACCESS_PASSWORD ||= randomBytes(18).toString('base64url');
console.log('Client demo login: client / ' + process.env.DEMO_ACCESS_PASSWORD);
process.env.ADMIN_PIN = '2468';
process.env.DELIVERY_AGENT_PIN = '1357';
process.env.ADMIN_SESSION_SECRET = randomBytes(32).toString('hex');
process.env.DELIVERY_AGENT_SECRET = randomBytes(32).toString('hex');
process.env.DELIVERY_OTP_SECRET = randomBytes(32).toString('hex');
// Never enable live payment or email integrations in the demo container.
for (const key of ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'RESEND_API_KEY',
  'SUPABASE_SERVICE_ROLE_KEY', 'NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY']) {
  delete process.env[key];
}
require('./server.js');
