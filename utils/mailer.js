const nodemailer = require("nodemailer");
const fs = require("fs");
const path = require("path");
const handlebars = require("handlebars");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});


const renderTemplate = (templateName, data) => {
  const filePath = path.join(__dirname, "../views", templateName);
  const source = fs.readFileSync(filePath, "utf8");
  const template = handlebars.compile(source);
  return template(data);
};


const sendOTP = async (to, code, nom) => {
  const html = renderTemplate("otp.hbs", {
    nom,
    code,
    date: new Date().toLocaleString()
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: "Code de vérification",
    html
  });
};


const sendResetCode = async (to, code, nom, email) => {
  const encodedEmail = encodeURIComponent(email);

  const html = renderTemplate("reset-password.hbs", {
    nom,
    code,
    date: new Date().toLocaleString(),
    encodedEmail
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: "Récupération de votre compte",
    html
  });
};

module.exports = {
  sendOTP,
  sendResetCode
};