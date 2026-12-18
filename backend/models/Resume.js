const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    originalName: {
        type: String,
        required: true
    },

    filename: {
        type: String,
        required: true
    },

    shareLink: {
        type: String,
        required: true
    },

    fileUrl: {
        type: String
    },

    skills: {
        type: [String],
        default: []
    },

    views: {
        type: Number,
        default: 0
    },

    downloads: {
        type: Number,
        default: 0
    },

    uploadedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Resume", resumeSchema);