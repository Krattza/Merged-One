import dotenv from "dotenv";
dotenv.config();

import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER, // your gmail
    pass: process.env.EMAIL_PASS, // app password (NOT normal password)
  },
});

// 🔹 Send OTP function
export async function sendOTP(email, otp) {
  try {
    console.log("Inside NodeMailer");
    console.log(process.env.EMAIL_USER);
    console.log(process.env.EMAIL_PASS);
    const response = await transporter.sendMail({
      from: `"FactorySync" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Verify Your OTP",
      html: `<h2>Your OTP Code is ${otp}</h2>`,
    });

    return response;
  } catch (e) {
    console.log("Nodemailer Error:", e);
    throw e;
  }
}

export default transporter;
