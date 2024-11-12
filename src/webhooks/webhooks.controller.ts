import {
    Controller,
    Post,
    Headers,
    HttpStatus,
    Inject,
    Req,
    Res,
    RawBodyRequest,
} from '@nestjs/common';
import { Stripe } from 'stripe';
import { ConfigService } from '@nestjs/config';
import { VinylsService } from '../vinyls/vinyls.service';
import { Response } from 'express';
import { ApiExcludeController } from '@nestjs/swagger';

@ApiExcludeController()
@Controller('webhooks')
export class WebhooksController {
    private stripe: Stripe;

    constructor(
        private configService: ConfigService,
        @Inject('VINYLS_SERVICE') private readonly vinylsService: VinylsService
    ) {
        this.stripe = new Stripe(
            this.configService.get<string>('stripe.secret')
        );
    }

    @Post('stripe')
    async handleStripeWebhook(
        @Req() req: RawBodyRequest<Request>,
        @Res() res: Response,
        @Headers('stripe-signature') signature: string
    ) {
        const endpointSecret = this.configService.get<string>('stripe.webhook');
        let event: Stripe.Event;

        try {
            event = this.stripe.webhooks.constructEvent(
                req.rawBody,
                signature,
                endpointSecret
            );
        } catch (err) {
            throw new Error(`Webhook signature verification failed: ${err}`);
        }

        switch (event.type) {
            case 'checkout.session.completed':
                const session = event.data.object as Stripe.Checkout.Session;
                await this.vinylsService.handlePaymentSuccess(session);
                break;
            case 'checkout.session.async_payment_failed':
                const failedSession = event.data
                    .object as Stripe.Checkout.Session;
                await this.vinylsService.handlePaymentFailure(failedSession);
                break;
            default:
                console.log(`Unhandled event type ${event.type}`);
        }

        return res.status(HttpStatus.OK).json({});
    }
}
