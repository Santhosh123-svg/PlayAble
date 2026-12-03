
const nodemailer = require("nodemailer");

const escapeHtml = (value) => {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

const sendTemporaryPassword = async (email, name, password) => {
  try {
    // CHECK REQUIRED SMTP ENVIRONMENT VARIABLES
    const requiredEnv = [
      "SMTP_HOST",
      "SMTP_PORT",
      "SMTP_USER",
      "SMTP_PASS",
    ];

    const missingEnv = requiredEnv.filter(
      (key) => !process.env[key]
    );

    if (missingEnv.length > 0) {
      throw new Error(
        `Missing SMTP environment variables: ${missingEnv.join(", ")}`
      );
    }

    if (!email || !name || !password) {
      throw new Error(
        "Email, name and temporary password are required"
      );
    }

    const smtpPort = Number(process.env.SMTP_PORT);

    if (!Number.isInteger(smtpPort) || smtpPort <= 0) {
      throw new Error("Invalid SMTP_PORT configuration");
    }

    const smtpPassword = process.env.SMTP_PASS.replace(/\s/g, "");

    // CREATE SMTP TRANSPORTER
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: smtpPort,
      secure: smtpPort === 465,

      auth: {
        user: process.env.SMTP_USER,
        pass: smtpPassword,
      },

      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000,

      tls: {
        minVersion: "TLSv1.2",
      },
    });

    // ESCAPE HTML VALUES
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safePassword = escapeHtml(password);

    // EMAIL CONTENT
    const mailOptions = {
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: email,
      subject: "Welcome to PlayAble! Your Account Details",

      text: `
Hello ${name},

Welcome to PlayAble!

Your account has been successfully created.

Account Details:
Name: ${name}
Email: ${email}
Temporary Password: ${password}

IMPORTANT:
Your temporary password expires in 24 hours.
Please log in and create a new password.

Please keep your login details private.

Regards,
PlayAble Team
      `,

      html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to PlayAble</title>
</head>

<body style="
  margin:0;
  padding:0;
  background-color:#f3f5f9;
  font-family:Arial,Helvetica,sans-serif;
  color:#172554;
">

<table width="100%" cellpadding="0" cellspacing="0"
  style="background-color:#f3f5f9;padding:35px 12px;">
  <tr>
    <td align="center">

      <table width="100%" cellpadding="0" cellspacing="0"
        style="
          max-width:580px;
          background-color:#ffffff;
          border-radius:14px;
          overflow:hidden;
        ">

        <!-- HEADER -->
        <tr>
          <td align="center"
            style="
              background-color:#172554;
              padding:30px 20px;
              border-bottom:5px solid #facc15;
            ">

            <h1 style="
              margin:0;
              color:#ffffff;
              font-size:32px;
              letter-spacing:1px;
            ">
              Play<span style="color:#facc15;">Able</span>
            </h1>

            <p style="
              margin:10px 0 0;
              color:#dbeafe;
              font-size:13px;
            ">
              Learn • Play • Grow
            </p>

          </td>
        </tr>

        <!-- WELCOME -->
        <tr>
          <td style="padding:32px 28px 15px;">

            <h2 style="
              margin:0 0 15px;
              color:#172554;
              font-size:24px;
            ">
              Welcome, ${safeName}!
            </h2>

            <p style="
              color:#475569;
              font-size:15px;
              line-height:1.7;
              margin:0;
            ">
              Great news! Your PlayAble account has been
              successfully created. You can now log in
              and start your learning journey.
            </p>

          </td>
        </tr>

        <!-- ACCOUNT DETAILS -->
        <tr>
          <td style="padding:15px 28px;">

            <table width="100%" cellpadding="0" cellspacing="0"
              style="
                background-color:#f8fafc;
                border:1px solid #e2e8f0;
                border-radius:10px;
              ">

              <tr>
                <td style="padding:20px;">

                  <h3 style="
                    margin:0 0 18px;
                    color:#172554;
                    font-size:17px;
                  ">
                    Your Account Details
                  </h3>

                  <p style="
                    margin:0 0 12px;
                    color:#64748b;
                    font-size:13px;
                  ">
                    REGISTERED EMAIL
                  </p>

                  <p style="
                    margin:0 0 20px;
                    color:#172554;
                    font-size:15px;
                    font-weight:bold;
                    word-break:break-word;
                  ">
                    ${safeEmail}
                  </p>

                  <p style="
                    margin:0 0 10px;
                    color:#64748b;
                    font-size:13px;
                  ">
                    TEMPORARY PASSWORD
                  </p>

                  <div style="
                    background-color:#fef9c3;
                    border:1px dashed #eab308;
                    border-radius:8px;
                    padding:15px;
                    text-align:center;
                  ">
                    <span style="
                      color:#713f12;
                      font-size:20px;
                      font-weight:bold;
                      letter-spacing:1px;
                      word-break:break-all;
                    ">
                      ${safePassword}
                    </span>
                  </div>

                </td>
              </tr>
            </table>

          </td>
        </tr>

        <!-- SECURITY INSTRUCTIONS -->
        <tr>
          <td style="padding:15px 28px;">

            <table width="100%" cellpadding="0" cellspacing="0"
              style="
                background-color:#eff6ff;
                border-left:4px solid #2563eb;
                border-radius:6px;
              ">

              <tr>
                <td style="padding:17px;">

                  <h3 style="
                    margin:0 0 10px;
                    color:#1e40af;
                    font-size:16px;
                  ">
                    Important Security Instructions
                  </h3>

                  <p style="
                    margin:0;
                    color:#334155;
                    font-size:14px;
                    line-height:1.8;
                  ">
                    1. Log in using your registered email
                    and temporary password.<br>

                    2. Create a new password when prompted.<br>

                    3. Keep your password private.
                  </p>

                  <p style="
                    margin:12px 0 0;
                    color:#b45309;
                    font-size:13px;
                    font-weight:bold;
                  ">
                    Your temporary password expires in 24 hours.
                  </p>

                </td>
              </tr>
            </table>

          </td>
        </tr>

        <!-- FOOTER -->
        <tr>
          <td align="center" style="
            padding:25px;
            background-color:#172554;
          ">

            <p style="
              margin:0 0 8px;
              color:#facc15;
              font-size:17px;
              font-weight:bold;
            ">
              PlayAble
            </p>

            <p style="
              margin:0;
              color:#cbd5e1;
              font-size:12px;
              line-height:1.7;
            ">
              Learn • Play • Grow<br>
              This is an automated account notification.
              Please do not reply to this email.
            </p>

          </td>
        </tr>

      </table>

    </td>
  </tr>
</table>

</body>
</html>
      `,
    };

    // SEND EMAIL
    const info = await transporter.sendMail(mailOptions);

    console.log("Temporary password email sent:", info.messageId);

    return info;
  } catch (error) {
    console.error("Temporary Password Email Error:", error.message);
    throw error;
  }
};

module.exports = sendTemporaryPassword;
