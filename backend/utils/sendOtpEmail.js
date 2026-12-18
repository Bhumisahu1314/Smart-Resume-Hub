const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

async function sendOtpEmail(email, otp) {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Smart Resume Hub - Email Verification OTP",
        text: `Your Smart Resume Hub verification OTP is ${otp}. It is valid for 5 minutes. Do not share this OTP with anyone.`
    });
}

module.exports = sendOtpEmail;