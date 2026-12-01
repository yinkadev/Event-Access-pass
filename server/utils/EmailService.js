
const axios = require("axios");

const sendEmail = async ({
  to,
  subject,
  html,
  text,
  attachments = [],
  replyTo,
}) => {
  if (
    !process.env.BREVO_API_KEY ||
    !process.env.EMAIL_FROM_ADDRESS
  ) {
    throw new Error(
      "Email configuration is incomplete. Check BREVO_API_KEY and EMAIL_FROM_ADDRESS."
    );
  }

  // Convert inline QR-code attachments into embedded images.
  let emailHtml = html || "";

  const regularAttachments = [];

  for (const attachment of attachments) {
    const content = Buffer.isBuffer(attachment.content)
      ? attachment.content
      : Buffer.from(attachment.content);

    const base64Content = content.toString("base64");

    if (attachment.cid) {
      const dataUrl = `data:${attachment.contentType || "image/png"};base64,${base64Content}`;

      emailHtml = emailHtml.split(`cid:${attachment.cid}`).join(dataUrl);
    } else {
      regularAttachments.push({
        name: attachment.filename,
        content: base64Content,
      });
    }
  }

  const payload = {
    sender: {
      name: process.env.EMAIL_FROM_NAME || "AccessPass",
      email: process.env.EMAIL_FROM_ADDRESS,
    },
    to: [
      {
        email: to,
      },
    ],
    subject,
    htmlContent: emailHtml,
    textContent: text || "",
  };

  if (regularAttachments.length > 0) {
    payload.attachment = regularAttachments;
  }

  if (replyTo) {
    payload.replyTo =
      typeof replyTo === "string"
        ? { email: replyTo }
        : {
            email: replyTo.email,
            ...(replyTo.name ? { name: replyTo.name } : {}),
          };
  }

  try {
    const response = await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      payload,
      {
        headers: {
          "api-key": process.env.BREVO_API_KEY,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        timeout: 15000,
      }
    );

    console.log("AccessPass email accepted by Brevo:", response.data.messageId);

    return response.data;
  } catch (error) {
    console.error(
      "Brevo email API error:",
      error.response?.data || error.message
    );

    throw new Error("Unable to send email through Brevo.");
  }
};

module.exports = { sendEmail };

