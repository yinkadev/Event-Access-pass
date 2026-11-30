
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { sendEmail } = require("../utils/EmailService");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");

// Email validation
const isValidEmail = (email) => {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
};


// Password validation
const validatePassword = (password) => {
  if (typeof password !== "string") {
    return "Please provide a valid password.";
  }

  if (password.length < 8) {
    return "Password must be at least 8 characters long.";
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return "Password is too long. Maximum is 72 bytes.";
  }

  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter.";
  }

  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter.";
  }

  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one number.";
  }

  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Password must contain at least one special character.";
  }

  return null;
};
// Register user
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    // Validate required fields
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide your name, email and password.",
      });
    }

    const cleanName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    // Validate name
    if (cleanName.length < 2 || cleanName.length > 80) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 80 characters.",
      });
    }

    // Validate email
    if (
      normalizedEmail.length > 254 ||
      !isValidEmail(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    // Validate password
   // Validate password
const passwordError = validatePassword(password);

if (passwordError) {
  return res.status(400).json({
    success: false,
    message: passwordError,
  });
}
    // Check for existing account
    const exists = await User.findOne({
      email: normalizedEmail,
    });

    if (exists) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user (role is assigned by the database default)
    const user = await User.create({
      name: cleanName,
      email: normalizedEmail,
      password: hashedPassword,
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      token: generateToken(user._id, user.role),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Registration error:", err);

    // Handle duplicate email attempts, including simultaneous requests
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again later.",
    });
  }
};

// Login user
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide your email and password.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (
      normalizedEmail.length > 254 ||
      !isValidEmail(normalizedEmail) ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials.",
      });
    }

   const user = await User.findOne({
  email: normalizedEmail,
}).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials.",
      });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token: generateToken(user._id, user.role),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again later.",
    });
  }
};


// Request password reset
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide your email address.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (
      normalizedEmail.length > 254 ||
      !isValidEmail(normalizedEmail)
    ) {
      return res.status(200).json({
        success: true,
        message: "If an account exists with that email, a reset link will be sent.",
      });
    }

    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+resetPasswordToken +resetPasswordExpires");

    // Use the same response whether the account exists or not
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If an account exists with that email, a reset link will be sent.",
      });
    }

    // Generate a secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only the hashed token
    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Link expires after 15 minutes
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    const frontendUrl = process.env.CLIENT_URL;

    if (!frontendUrl) {
      throw new Error("CLIENT_URL is not configured.");
    }

    const resetUrl = `${frontendUrl.replace(/\/$/, "")}/reset-password/${resetToken}`;

    await sendEmail({
      to: user.email,
      subject: "Reset Your AccessPass Password",
      text: `You requested a password reset. Open this link within 15 minutes: ${resetUrl}. If you did not request this, ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px;">
          <h2>Reset Your AccessPass Password</h2>
          <p>We received a request to reset your AccessPass account password.</p>
          <p>Click the button below to choose a new password. This link expires in 15 minutes.</p>
          <p style="margin: 30px 0;">
            <a href="${resetUrl}"
              style="background: #2563eb; color: white; padding: 12px 22px; text-decoration: none; border-radius: 6px;">
              Reset Password
            </a>
          </p>
          <p>If you did not request this reset, you can safely ignore this email.</p>
          <p>AccessPass Support</p>
        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: "If an account exists with that email, a reset link will be sent.",
    });
  } catch (err) {
    console.error("Forgot password error:", err);

    return res.status(500).json({
      success: false,
      message: "Unable to process your request. Please try again later.",
    });
  }
};



// Reset password
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body || {};

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset link.",
      });
    }

  // Validate new password
const passwordError = validatePassword(password);

if (passwordError) {
  return res.status(400).json({
    success: false,
    message: passwordError,
  });
}

    // Hash the token received from the reset link
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find the account with a valid, unexpired reset token
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select("+resetPasswordToken +resetPasswordExpires");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset link.",
      });
    }

    // Hash and save the new password
    user.password = await bcrypt.hash(password, 10);
    user.passwordChangedAt = new Date();

    // Make the reset token unusable after successful reset
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

 
await user.save();

// Send password change confirmation email
try {
  await sendEmail({
    to: user.email,
    subject: "Your AccessPass Password Has Been Changed",
    text: "Your AccessPass account password has been changed successfully. If you did not make this change, please contact AccessPass Support immediately.",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px;">
        <h2>Password Changed Successfully</h2>
        <p>Your AccessPass account password has been changed successfully.</p>
        <p>If you made this change, no further action is needed.</p>
        <p><strong>If you did not change your password, please contact AccessPass Support immediately.</strong></p>
        <p>AccessPass Support</p>
      </div>
    `,
  });
} catch (emailError) {
  console.error("Password confirmation email failed:", emailError);
}

return res.status(200).json({
  success: true,
  message: "Your password has been reset successfully. Please log in.",
});

  } catch (err) {
    console.error("Reset password error:", err);

    return res.status(500).json({
      success: false,
      message: "Unable to reset your password. Please try again later.",
    });
  }
};