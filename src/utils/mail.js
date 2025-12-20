import Mailgen from "mailgen";
import nodemailer from "nodemailer"

const sendEmail = async (options) => {
    const mailGenerator = new Mailgen({
        theme: "default",
        product: {
            name: "TaskManager",
            link: "https://taskmanager.com"
        }
    })
    const emailTextual = mailGenerator.generatePlaintext(options.mailgenContent) // browser which doesn't supports html
    const emailHTML = mailGenerator.generate(options.mailgenContent) // browser which supports html


const transport = nodemailer.createTransport({
  host: process.env.MAILTRAP_SMTP_HOST,
  port: process.env.MAILTRAP_SMTP_PORT,             // this one for testing only
  auth: {
    user: process.env.MAILTRAP_SMTP_USER,
    pass: process.env.MAILTRAP_SMTP_PASS
  }
})

// const transport = nodemailer.createTransport({
//     service: "gmail",
//     auth: {                                        // this one for really sending the email through my gmail acc- projectManagement.udr@gmail.com and also required the app pass key
//         user: process.env.MAIL_USER_NAME, // and this is the gmail account
//         pass: process.env.MAIL_APP_PASS   // here this is the app pass key
//     }
// })

const mail = {
    from: "mail.taskmanager@example.com",
    to: options.email,
    subject: options.subject,
    text: emailTextual,
    html: emailHTML
}

try {
    const info = await transport.sendMail(mail)
    console.log("✅ Email sent successfully")
    console.log("Message ID:", info.messageId)
} catch (error) {
    console.error("❌ Email service failed")
    console.error(error)
}

}

const emailVerificationMailgenContent = (username, verificationUrl) => {
    return {
    body: {
        name: username,
        intro: 'Welcome to our website! We are very excited to have you on board.',
        action: {
            instructions: 'To get started, please click here:',
            button: {
                color: '#22BC66',
                text: 'Confirm your account',
                link: verificationUrl
            }
        },
        outro: 'Need help, or have questions? Just reply to this email, we\'d love to help.'
    }
};
}

const forgotPasswordMailgenContent = (username, passwordResetUrl) => {
    return {
    body: {
        name: username,
        intro: 'We got a request to change the password of your account.',
        action: {
            instructions: 'To change your password, please click here:',
            button: {
                color: '#22BC66',
                text: 'Reset password',
                link: passwordResetUrl
            }
        },
        outro: 'Need help, or have questions? Just reply to this email, we\'d love to help.'
    }
};
}

export {emailVerificationMailgenContent, forgotPasswordMailgenContent, sendEmail}