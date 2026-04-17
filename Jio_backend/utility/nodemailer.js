const dotenv = require("dotenv");
const nodemailer = require("nodemailer");
const fs = require("fs");

dotenv.config();

// Through which service you have to send the mail (from Pocs/6_7_Email_forget_rest/poc/2_nodemailerEmail.js)
const sendGridDetails = {
    host: "smtp.sendgrid.net",
    port: 465,
    secure: true,
    auth: {
        user: "apikey",
        pass: process.env.SENDGRID_API_KEY,
    },
};

async function updateTemplateHelper(templatePath, toReplaceObject) {
    let templateContent = await fs.promises.readFile(templatePath, "utf-8");
    const keyArrs = Object.keys(toReplaceObject);
    keyArrs.forEach((key) => {
        templateContent = templateContent.replace(`#{${key}}`, toReplaceObject[key]);
    });
    return templateContent;
}

/**
 * Send HTML email using SendGrid SMTP (nodemailer), same transport as POC.
 * @param {string} templatePath - Path to HTML template with #{key} placeholders
 * @param {string} recieverEmail
 * @param {object} toReplaceObject - Keys match template placeholders
 */
async function emailSender(templatePath, recieverEmail, toReplaceObject) {
    const content = await updateTemplateHelper(templatePath, toReplaceObject);
    const msg = {
        to: recieverEmail,
        from: process.env.EMAIL_FROM || "jasbir.singh@scaler.com",
        subject: process.env.EMAIL_SUBJECT || "Sending First Email",
        text: "",
        html: content,
    };

    const transporter = nodemailer.createTransport(sendGridDetails);

    return transporter
        .sendMail(msg)
        .then(() => {
            console.log("Email sent");
        })
        .catch((error) => {
            console.error(error);
        });
}

module.exports = emailSender;
