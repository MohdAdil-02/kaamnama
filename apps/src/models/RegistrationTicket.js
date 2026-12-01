import mongoose from "mongoose";

const schema = new mongoose.Schema({
  _id: String, // SHA-256 digest of the random registration token
  phone: { type: String, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

export default mongoose.model("RegistrationTicket", schema);
