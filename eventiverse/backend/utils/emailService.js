const nodemailer = require("nodemailer");

const buildTransport = () => {
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD;
  const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
  const smtpPort = Number(process.env.SMTP_PORT || 587);

  if (!smtpUser || !smtpPass) {
    return null;
  }

  return nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });
};

const sendRegistrationEmail = async ({
  recipientEmail,
  recipientName,
  event,
}) => {
  const transporter = buildTransport();
  if (!transporter) {
    return { skipped: true, reason: "SMTP credentials missing" };
  }

  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER;
  const eventDate = new Date(event.date).toLocaleDateString();
  const eventTime = event.time || "TBA";
  const eventVenue = event.venue || "TBA";
  const eventLocation = event.location || "TBA";
  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
  const eventUrl = `${frontendUrl}/events/${event._id}`;

  const subject =
    process.env.REGISTRATION_EMAIL_SUBJECT || "Event Registration Confirmed";
  const text = `Hi ${recipientName || "there"},\n\nYour registration is confirmed.\n\nEvent: ${event.title}\nDate: ${eventDate}\nTime: ${eventTime}\nVenue: ${eventVenue}\nLocation: ${eventLocation}\nStatus: Registered\n\nView details: ${eventUrl}\n\nThanks,\nEventiverse Team`;

  await transporter.sendMail({
    from: `Eventiverse <${fromAddress}>`,
    to: recipientEmail,
    subject,
    text,
  });

  return { skipped: false };
};

module.exports = {
  sendRegistrationEmail,
};
