import emailQueue from '../queues/emailQueue';
import { sendWelcomeEmail } from '../services/emailService';

emailQueue.process('sendWelcome', async (job: any) => {
  try {
    const { email, name } = job.data;
    console.log(`Processing welcome email job for ${email}`);
    await sendWelcomeEmail({ to: email, name });
    return Promise.resolve();
  } catch (err) {
    console.error('Failed to send welcome email:', err);
    throw err;
  }
});

emailQueue.on('failed', (job: any, err: any) => {
  console.error(`Job ${job.id} failed:`, err);
});

console.log('Email worker started and listening for jobs...');
