import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
}

export interface EmailService {
  send(message: EmailMessage): Promise<void>;
}

/** Development and test adapter: keeps emails in memory and logs them instead of sending. */
class ConsoleEmailService implements EmailService {
  readonly sent: EmailMessage[] = [];

  async send(message: EmailMessage) {
    this.sent.push(message);
    logger.info(`Email (console adapter) from ${env.EMAIL_FROM}`, { ...message });
  }
}

/** Sends through any SMTP server, e.g. a free Gmail account with an app password or Brevo's free plan. */
class SmtpEmailService implements EmailService {
  private readonly transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    // Port 465 is TLS from the start; other ports (587) upgrade with STARTTLS.
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });

  async send(message: EmailMessage) {
    await this.transport.sendMail({ from: env.EMAIL_FROM, ...message });
  }
}

const consoleEmail = new ConsoleEmailService();

/** What the console adapter "sent", for tests. Always empty when SMTP is used. */
export const devOutbox = consoleEmail.sent;

export const emailService: EmailService =
  env.EMAIL_PROVIDER === 'smtp' ? new SmtpEmailService() : consoleEmail;
