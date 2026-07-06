const { createHmac, randomBytes } = require("crypto");
const mongoose = require("mongoose");
const { createTokenForUser } = require("../services/authentication");

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },

    password: {
      type: String,
      required: true,
    },

    salt: {
      type: String,
      
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    profileImageUrl: {
      type: String,
      default: "/images/def.png",
    },

    role: {
      type: String,
      enum: ["USER", "ADMIN"],
      default: "USER",
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {

    const user = this;

    if (!user.isModified("password")) return;

    const salt = randomBytes(16).toString("hex");

    const hashedPassword = createHmac("sha256", salt)
        .update(user.password)
        .digest("hex");

    user.salt = salt;
    user.password = hashedPassword;
});
userSchema.statics.matchPasswordAndGenerateToken = async function (email, password) {

    const user = await this.findOne({ email });

    if (!user) throw new Error('User not found !');

    const salt = user.salt;

    const hashedPassword = user.password;

    const userProvidedHash = createHmac("sha256", salt)
        .update(password)
        .digest("hex");
    if(hashedPassword!==userProvidedHash) throw new Error(' Incorrect Password!');

    // token bna diya password ki jagah bs via jwt 
    const token = createTokenForUser(user);
    return token;
};

const User = mongoose.model("user", userSchema);

module.exports = User;