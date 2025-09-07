import nodemailer from 'nodemailer';

const EMAIL = 'BradleyMark9862@outlook.com';
const PASS = 'dkedkn7102';

const sendEmailSMTP = async (email, pass, subject = "Test Email", body = "hello") => {
    try {
        // Uses your regular Outlook credentials - NO Azure needed!
        const transporter = nodemailer.createTransport({  // Fixed: createTransport, not createTransporter
            service: 'outlook', // or 'hotmail'
            auth: {
                user: email, // Your regular login email
                pass: pass   // Your regular login password
            }
        });

        const mailOptions = {
            from: email,
            to: email,
            subject: subject,
            text: body
        };

        const result = await transporter.sendMail(mailOptions);
        console.log('Email sent successfully:', result);
        return result;
    } catch (error) {
        console.log("Failed to send email via SMTP:", error);
        throw error;
    }
};

await sendEmailSMTP(EMAIL, PASS);