
const mongoose = require("mongoose");

const savedJobSchema = new mongoose.Schema({
    opportunityId: {
        type: String,
        required: true
    },

    title: {
        type: String,
        required: true
    },

    company: {
        type: String,
        required: true
    },

    type: {
        type: String,
        required: true
    },

    applyLink: {
        type: String,
        required: true
    },

    savedAt: {
        type: Date,
        default: Date.now
    }
});

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    isVerified: {
        type: Boolean,
        default: false
    },

    otpHash: {
        type: String,
        default: null
    },

    otpExpiresAt: {
        type: Date,
        default: null
    },

    savedJobs: {
        type: [savedJobSchema],
        default: []
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

const User = mongoose.model("User", userSchema);

module.exports = User;
