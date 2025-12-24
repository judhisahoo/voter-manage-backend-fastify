import nodemailer from 'nodemailer';

const transportConfig = {
  host: process.env.SMTP_HOST || 'smtp.example.com',
  port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || ''
  }
};

const transporter = nodemailer.createTransport(transportConfig as any);

export async function sendWelcomeEmail({ to, name }: { to: string; name?: string }) {
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'no-reply@example.com',
    to,
    subject: 'Welcome to Voter Management API',
    text: `Hi ${name || ''},\n\nThank you for registering.\n\nRegards,\nVoter Management Team`,
    html: `<p>Hi ${name || ''},</p><p>Thank you for registering.</p><p>Regards,<br/>Voter Management Team</p>`
  };

  return transporter.sendMail(mailOptions as any);
}
