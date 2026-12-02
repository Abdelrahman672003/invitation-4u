import { logger } from '../lib/logger.js';
import { prisma } from '../lib/prisma.js';

/**
 * Empties the customer data and keeps what the site is built from: templates, occasions and their types,
 * packages, the artwork library and administrator accounts. It removes invitations (with their guests,
 * replies and blessings), payments, payment webhook records, the audit log, and every non-admin account.
 * Uploaded files on disk are not touched.
 *
 * It only counts unless CONFIRM_WIPE=yes is set, and it cannot be undone, so take a database backup first:
 *
 *   docker compose exec api node apps/api/dist/reset-data.js                       # counts only
 *   docker compose exec -e CONFIRM_WIPE=yes api node apps/api/dist/reset-data.js   # really deletes
 */
async function main() {
  const counts = {
    invitations: await prisma.invitation.count(),
    guests: await prisma.guest.count(),
    rsvps: await prisma.rsvp.count(),
    blessings: await prisma.blessing.count(),
    payments: await prisma.payment.count(),
    webhookEvents: await prisma.webhookEvent.count(),
    auditLogs: await prisma.auditLog.count(),
    customers: await prisma.user.count({ where: { role: { not: 'ADMIN' } } }),
    adminsKept: await prisma.user.count({ where: { role: 'ADMIN' } }),
    templatesKept: await prisma.template.count(),
  };
  logger.info('Data that would be removed, and what stays', counts);

  if (process.env.CONFIRM_WIPE !== 'yes') {
    logger.info('Nothing was deleted. Run again with CONFIRM_WIPE=yes to delete.');
    return;
  }
  if (counts.adminsKept === 0)
    throw new Error('Refusing to continue: there is no administrator account to keep.');

  await prisma.$transaction([
    prisma.webhookEvent.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.payment.deleteMany(),
    // Guests, replies and blessings go with their invitations.
    prisma.invitation.deleteMany(),
    // Sessions and password-reset tokens go with their users.
    prisma.user.deleteMany({ where: { role: { not: 'ADMIN' } } }),
  ]);
  logger.info('Done. Templates, occasions, packages, artwork and administrators were kept.');
}

main()
  .catch((error: unknown) => {
    logger.error('Reset failed', { error: error instanceof Error ? error.message : String(error) });
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
