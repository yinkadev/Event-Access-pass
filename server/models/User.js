const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

password: {
  type: String,
  required: true,
  select: false,
},


resetPasswordToken: {
  type: String,
  default: undefined,
  select: false,
},

passwordChangedAt: {
  type: Date,
  default: undefined,
  select: false,
},

resetPasswordExpires: {
  type: Date,
  default: undefined,
  select: false,
},

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);