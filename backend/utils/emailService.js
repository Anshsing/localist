import nodemailer from "nodemailer";

const transporterPromise = nodemailer.createTestAccount().then(testAccount =>
  nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  })
);

export const sendEmail = async (to, subject, html) => {
  const transporter = await transporterPromise;

  const info = await transporter.sendMail({
    from: '"YourApp" <no-reply@yourapp.com>',
    to,
    subject,
    html,
  });

  const previewUrl = nodemailer.getTestMessageUrl(info);
  console.log("✅ Email sent");
  console.log("🔍 Email Preview from Nodemailer:", previewUrl);
};