const nodemailer = require("nodemailer");

const createTransport = async () => {
  if (process.env.SMTP_HOST && process.env.SMTP_PORT) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === "true",
      auth:
        process.env.SMTP_USER && process.env.SMTP_PASS
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          : undefined,
    });
  }

  try {
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  } catch {
    // Offline-safe development transport that logs email payload locally.
    return nodemailer.createTransport({ jsonTransport: true });
  }
};

const sendMail = async ({ to, subject, html }) => {
  try {
    const transporter = await createTransport();
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || "no-reply@mern-auth.local",
      to,
      subject,
      html,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`Preview email: ${previewUrl}`);
    } else if (info.message) {
      console.log(`Local email payload: ${info.message.toString()}`);
    }
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Email send failed in development mode:", error.message);
      return;
    }
    throw error;
  }
};

module.exports = { sendMail };
