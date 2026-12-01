
const axios = require("axios");

const sendEmail = async ({
  to,
  subject,
  html,
  text,
  attachments = [],
  replyTo,
}) => {
  if (!process.env.BREVO_API_KEY || !process.env.EMAIL_FROM_ADDRESS) {
    throw new Error(
      "Email configuration is incomplete. Check BREVO_API_KEY and EMAIL_FROM_ADDRESS."
    );
  }

  let emailHtml = html || "";
  const emailAttachments = [];

  for (const attachment of attachments) {
    const content = Buffer.isBuffer(attachment.content)
      ? attachment.content
      : Buffer.from(attachment.content);

    const base64Content = content.toString("base64");

    if (attachment.cid) {
      // Match the HTML CID reference to the attachment filename.
      const inlineName = attachment.filename;

      emailHtml = emailHtml
        .split(`cid:${attachment.cid}`)
        .join(`cid:${inlineName}`);

      emailAttachments.push({
        name: inlineName,
        content: base64Content,
      });
    } else {
      emailAttachments.push({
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
    to: [{ email: to }],
    subject,
    htmlContent: emailHtml,
    textContent: text || "",
  };

  if (emailAttachments.length > 0) {
    payload.attachment = emailAttachments;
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

    console.log(
      "AccessPass email accepted by Brevo:",
      response.data.messageId
    );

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
