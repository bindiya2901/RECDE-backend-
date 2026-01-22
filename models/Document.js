const mongoose = require("mongoose");

const DocumentSchema = new mongoose.Schema({
  _id: String,
  content: {
    type: String,
    default: ""
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Document", DocumentSchema);
