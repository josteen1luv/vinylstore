import nodemailer from 'nodemailer';
import userEvents from '../events/user-events';
import logger from '../logger';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

userEvents.on(
    'profileUpdated',
    async (user: { email: string; firstName: string }) => {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: 'Profile Updated Successfully',
            text: `Hi ${user.firstName},\n\nYour profile has been updated successfully.\n\nBest regards,\nVladyslav Gorchakov`,
        };

        try {
            await transporter.sendMail(mailOptions);
        } catch (e) {
            logger.error(e);
        }
    }
);
