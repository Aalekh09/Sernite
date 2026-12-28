import nodemailer from 'nodemailer';

let transport;

function getTransport() {
  const { SMTP_HOST, SMTP_PORT = '587', SMTP_SECURE = 'false', SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_FROM) return null;

  if (!transport) {
    const auth = SMTP_USER && SMTP_PASSWORD ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined;
    transport = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: SMTP_SECURE === 'true',
      ...(auth && { auth }),
    });
  }
  return { transport, from: SMTP_FROM };
}

export async function sendEmail({ to, subject, text }) {
  if (!to) return { status: 'skipped' };

  try {
    const mailer = getTransport();
    if (!mailer) return { status: 'not_configured' };
    await mailer.transport.sendMail({ from: mailer.from, to, subject, text });
    return { status: 'sent' };
  } catch (error) {
    console.error('Email notification failed:', error.code || 'SMTP error');
    return { status: 'failed' };
  }
}

export async function sendSubmissionEmails({ kind, record, career, clientUrl }) {
  const teamEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL;
  const recordType = kind === 'inquiries' ? 'quote request'
    : kind === 'applications' ? 'career application'
      : kind === 'meeting-requests' ? 'consultation request'
      : 'contact message';
  const subject = `New ${recordType} submitted to Sernite`;
  const details = [
    `Name: ${record.name}`,
    `Email: ${record.email}`,
    record.service && `Service: ${record.service}`,
    record.subject && `Subject: ${record.subject}`,
    career && `Role: ${career.title}`,
    record.preferredDate && `Preferred date: ${record.preferredDate}`,
    record.preferredTime && `Preferred time: ${record.preferredTime}`,
    record.timezone && `Timezone: ${record.timezone}`,
    record.details && `Details: ${record.details}`,
    record.message && `Message: ${record.message}`,
    record.topics && `Topics: ${record.topics}`,
    record.coverLetter && `Cover letter: ${record.coverLetter}`,
  ].filter(Boolean).join('\n\n');
  const [team, submitter] = await Promise.all([
    sendEmail({ to: teamEmail, subject, text: `A new ${recordType} was submitted.\n\n${details}` }),
    sendEmail({
      to: record.email,
      subject: `We received your ${recordType}`,
      text: `Hello ${record.name},\n\nWe received your ${recordType}${career ? ` for ${career.title}` : ''}. Our team will follow up by email.\n\n${clientUrl}`,
    }),
  ]);
  return { team: team.status, submitter: submitter.status };
}

export async function sendStatusEmail({ kind, record, career, status, clientUrl }) {
  const recordType = kind === 'applications' ? 'career application'
    : kind === 'meeting-requests' ? 'consultation request'
      : kind === 'inquiries' ? 'project inquiry'
        : 'contact request';
  const subject = `Update on your ${recordType}`;
  const result = await sendEmail({
    to: record.email,
    subject,
    text: [
      `Hello ${record.name},`,
      '',
      `The status of your ${kind === 'applications' ? `application for ${career?.title || 'a role'}` : recordType} is now: ${status}.`,
      record.preferredDate && `Preferred consultation time: ${record.preferredDate} at ${record.preferredTime} (${record.timezone}).`,
      record.statusHistory?.at(-1)?.note && `Update: ${record.statusHistory.at(-1).note}`,
      record.nextStep && `Next step: ${record.nextStep}`,
      '',
      `Sign in to your Sernite workspace for the latest update: ${clientUrl}/login`,
    ].filter(Boolean).join('\n'),
  });
  return result.status;
}
