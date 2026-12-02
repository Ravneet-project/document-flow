
import nodemailer from "nodemailer";

const createTransporter = () => {
  const host = process.env.MAIL_HOST;
  const port = Number(process.env.MAIL_PORT);
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_PASS;

  // Validate SMTP configuration
  if (!host || !port || !user || !pass) {
    throw new Error("Missing SMTP configuration in .env file");
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });
};

export const sendDocumentProcessedEmail = async ({
  to,
  originalName,
  pageCount,
  wordCount
}) => {
  try {
    const transporter = createTransporter();

    const info = await transporter.sendMail({
      from: process.env.MAIL_FROM || "DocuFlow <no-reply@docuflow.test>",
      to,
      subject: "Your PDF has been processed successfully",

      text: `
Hello,

Your document has been processed successfully!

Document: ${originalName}
Total Pages: ${pageCount}
Total Words: ${wordCount}

Thank you for using DocuFlow.
      `,

      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>DocuFlow - Document Processed</h2>

          <p>Hello,</p>

          <p>Your PDF has been processed successfully!</p>

          <div style="background: #f4f4f4; padding: 15px; border-radius: 8px;">
            <p><strong>Document:</strong> ${originalName}</p>
            <p><strong>Total Pages:</strong> ${pageCount}</p>
            <p><strong>Total Words:</strong> ${wordCount}</p>
          </div>

          <p>Thank you for using DocuFlow!</p>
        </div>
      `
    });

    console.log("Email sent successfully:", info.messageId);

    return info;

  } catch (error) {
    console.error("Email service error:", error.message);
    throw error;
  }
};
