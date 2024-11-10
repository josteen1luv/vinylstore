import { Injectable, OnModuleInit } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import nodemailer from 'nodemailer';

import logger from '../../logger';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UserProfileUpdatedListener implements OnModuleInit {
    constructor(private configService: ConfigService) {}
    private transporter: nodemailer.Transporter;

    onModuleInit() {
        this.transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: this.configService.get<string>('smtp.user'),
                pass: this.configService.get<string>('smtp.pass'),
            },
        });
    }

    @OnEvent('profileUpdated')
    async handleProfileUpdatedEvent(user: {
        email: string;
        firstName: string;
    }) {
        const mailOptions = {
            from: this.configService.get<string>('smtp.user'),
            to: user.email,
            subject: 'Profile Updated Successfully',
            text: `Hi ${user.firstName},\n\nYour profile has been updated successfully.\n\nBest regards,\nVladyslav Gorchakov`,
        };

        try {
            await this.transporter.sendMail(mailOptions);
            logger.info('Profile update email sent successfully');
        } catch (error) {
            logger.error('Error sending profile update email:', error);
        }
    }
}
