const nodemailer = require('nodemailer');

function createTransport() {
  if (!process.env.SMTP_HOST) {
    // Preview mode – logs email to console, no SMTP needed
    return nodemailer.createTransport({ jsonTransport: true });
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

async function send(opts) {
  const transport = createTransport();
  const info = await transport.sendMail({
    from: process.env.EMAIL_FROM || 'Hire Hero <noreply@hirehero.co.uk>',
    ...opts,
  });
  if (!process.env.SMTP_HOST) {
    console.log('[Email preview]', JSON.parse(info.message));
  }
}

async function sendWelcomeEmail(user) {
  await send({
    to: user.email,
    subject: 'Welcome to Hire Hero – Your Introducer Portal is Ready',
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto">
        <div style="background:#0D1B2A;padding:24px 32px">
          <span style="color:#FFD60A;font-size:22px;font-weight:700">HIRE HERO</span>
        </div>
        <div style="padding:32px">
          <h2 style="color:#0D1B2A">Welcome, ${user.contactName}!</h2>
          <p>Your introducer account for <strong>${user.businessName}</strong> has been created successfully.</p>
          <p>You can now log in to your portal to start submitting non-fault accident referrals and track your earnings.</p>
          <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/login"
             style="display:inline-block;background:#FFD60A;color:#0D1B2A;padding:12px 24px;border-radius:6px;font-weight:600;text-decoration:none;margin-top:8px">
            Access My Portal
          </a>
          <p style="margin-top:24px;color:#627d98;font-size:13px">
            If you have any questions, contact us at support@hirehero.co.uk
          </p>
        </div>
        <div style="background:#f0f4f8;padding:16px 32px;font-size:11px;color:#8492a6">
          Hire Hero | FCA Authorised | GDPR Compliant
        </div>
      </div>
    `,
  });
}

async function sendNewReferralNotification(referral, introducer) {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@hirehero.co.uk';
  await send({
    to: adminEmail,
    subject: `New Referral: ${referral.referralId} from ${introducer.businessName}`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto">
        <div style="background:#0D1B2A;padding:24px 32px">
          <span style="color:#FFD60A;font-size:22px;font-weight:700">HIRE HERO</span>
        </div>
        <div style="padding:32px">
          <h2 style="color:#0D1B2A">New Referral Received</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px">
            <tr><td style="color:#627d98;padding:6px 0">Referral ID</td><td><strong>${referral.referralId}</strong></td></tr>
            <tr><td style="color:#627d98;padding:6px 0">Introducer</td><td>${introducer.businessName}</td></tr>
            <tr><td style="color:#627d98;padding:6px 0">Client</td><td>${referral.clientName}</td></tr>
            <tr><td style="color:#627d98;padding:6px 0">Eligibility</td><td>${referral.eligibilityVerdict} (${referral.eligibilityScore}/100)</td></tr>
            <tr><td style="color:#627d98;padding:6px 0">Accident Date</td><td>${referral.accidentDate}</td></tr>
          </table>
          <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/admin"
             style="display:inline-block;background:#0D1B2A;color:#FFD60A;padding:12px 24px;border-radius:6px;font-weight:600;text-decoration:none;margin-top:16px">
            Review in Admin Panel
          </a>
        </div>
      </div>
    `,
  });
}

module.exports = { sendWelcomeEmail, sendNewReferralNotification };
