const nodemailer = require('nodemailer');

const createTransport = () =>
  nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

const from = `"${process.env.FROM_NAME || 'AutoClaimBridge'}" <${process.env.FROM_EMAIL || 'noreply@autoclaimbridge.co.uk'}>`;

const sendWelcomeEmail = async (email, contactName, businessName) => {
  const transporter = createTransport();
  await transporter.sendMail({
    from,
    to: email,
    subject: 'Welcome to AutoClaimBridge — Your Portal is Ready',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;">
        <div style="background:#0D1B2A;padding:24px;text-align:center;">
          <h1 style="color:#FFD60A;margin:0;font-size:24px;">AutoClaimBridge</h1>
          <p style="color:#fff;margin:4px 0 0;font-size:13px;">Connecting Trade to Claims</p>
        </div>
        <div style="padding:32px;">
          <h2 style="color:#0D1B2A;">Welcome aboard, ${contactName}!</h2>
          <p style="color:#333;">Your business <strong>${businessName}</strong> has been successfully registered on the AutoClaimBridge platform.</p>
          <p style="color:#333;">You can now log in and start submitting accident referrals through your dedicated introducer portal.</p>
          <div style="text-align:center;margin:32px 0;">
            <a href="${process.env.CLIENT_URL}/login" style="background:#FFD60A;color:#0D1B2A;padding:14px 28px;border-radius:6px;text-decoration:none;font-weight:bold;font-size:15px;">
              Access Your Portal
            </a>
          </div>
          <p style="color:#666;font-size:13px;">If you have any questions, please contact us at <a href="mailto:support@autoclaimbridge.co.uk" style="color:#0D1B2A;">support@autoclaimbridge.co.uk</a></p>
        </div>
        <div style="background:#f5f5f5;padding:16px;text-align:center;">
          <p style="color:#999;font-size:12px;margin:0;">AutoClaimBridge | www.autoclaimbridge.co.uk</p>
          <p style="color:#999;font-size:12px;margin:4px 0 0;">FCA Compliant | GDPR Registered</p>
        </div>
      </div>
    `,
  });
};

const sendReferralConfirmationEmail = async (email, contactName, referralNumber, verdict) => {
  const transporter = createTransport();
  const verdictColour = verdict === 'Qualified' ? '#16a34a' : verdict === 'Ineligible' ? '#dc2626' : '#d97706';
  await transporter.sendMail({
    from,
    to: email,
    subject: `Referral ${referralNumber} Received — AutoClaimBridge`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;">
        <div style="background:#0D1B2A;padding:24px;text-align:center;">
          <h1 style="color:#FFD60A;margin:0;font-size:24px;">AutoClaimBridge</h1>
          <p style="color:#fff;margin:4px 0 0;font-size:13px;">Connecting Trade to Claims</p>
        </div>
        <div style="padding:32px;">
          <h2 style="color:#0D1B2A;">Referral Received</h2>
          <p style="color:#333;">Hi ${contactName}, your referral has been submitted successfully.</p>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:20px;margin:20px 0;">
            <p style="margin:0;color:#666;font-size:13px;">Referral ID</p>
            <p style="margin:4px 0 12px;color:#0D1B2A;font-weight:bold;font-size:18px;">${referralNumber}</p>
            <p style="margin:0;color:#666;font-size:13px;">Eligibility Verdict</p>
            <p style="margin:4px 0 0;color:${verdictColour};font-weight:bold;font-size:16px;">${verdict}</p>
          </div>
          <p style="color:#333;">Our team will review this referral shortly. You can track its status in your dashboard.</p>
        </div>
        <div style="background:#f5f5f5;padding:16px;text-align:center;">
          <p style="color:#999;font-size:12px;margin:0;">AutoClaimBridge | www.autoclaimbridge.co.uk</p>
        </div>
      </div>
    `,
  });
};

module.exports = { sendWelcomeEmail, sendReferralConfirmationEmail };
