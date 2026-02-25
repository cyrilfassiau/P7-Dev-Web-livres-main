const mongoose = require("mongoose");
const uniqueValidatorPkg = require("mongoose-unique-validator");

// compatibilité Node 24 / exports ES
const uniqueValidator = uniqueValidatorPkg.default || uniqueValidatorPkg;

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
});

userSchema.plugin(uniqueValidator);

module.exports = mongoose.model("User", userSchema);