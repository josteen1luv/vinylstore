import { Injectable } from '@nestjs/common';
import nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
    private transporter: nodemailer.Transporter;

    constructor(private configService: ConfigService) {
        this.transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: this.configService.get<string>('smtp.user'),
                pass: this.configService.get<string>('smtp.pass'),
            },
        });
    }

    public async sendEmail(
        to: string,
        subject: string,
        text: string
    ): Promise<void> {
        const mailOptions = {
            from: this.configService.get<string>('smtp.user'),
            to,
            subject,
            text,
        };

        try {
            await this.transporter.sendMail(mailOptions);
            console.log('Email sent successfully to ' + to);
        } catch (error) {
            console.error('Error sending email: ', error);
        }
    }
}
