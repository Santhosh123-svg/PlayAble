
require("dotenv").config();

const nodemailer = require("nodemailer");

const testEmail = async () => {
  try {
    const recipient = process.argv[2];

    if (!recipient) {
      throw new Error("Please provide a recipient email address.");
    }

    if (
      !process.env.SMTP_HOST ||
      !process.env.SMTP_USER ||
      !process.env.SMTP_PASS ||
      !process.env.SMTP_FROM
    ) {
      throw new Error("SMTP environment variables are missing.");
    }

    const port = Number(process.env.SMTP_PORT || 587);

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS.replace(/\s/g, ""),
      },
    });

    await transporter.verify();

    console.log("SMTP connection successful!");

    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: recipient,
      subject: "PlayAble - Email Test",
      text: "Hello! Your PlayAble email integration is working successfully.",
      html: `
        <h2>Welcome to PlayAble!</h2>
        <p>Your email integration is working successfully.</p>
        <p>This is a test email.</p>
      `,
    });

    console.log("Email sent successfully!");
    console.log("Message ID:", info.messageId);

  } catch (error) {
    console.error("Email test failed:", error.message);
    process.exitCode = 1;
  }
};

testEmail();
