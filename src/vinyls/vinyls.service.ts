import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Vinyl } from './vinyl.entity';
import { Review } from '../reviews/review.entity';
import { PaginationResponseDto } from '../shared/dtos/pagination.dto';
import { VinylDto } from './dtos/vinyl.dto';
import { Pagination } from '../shared/types/pagination';
import { AddVinylDto } from './dtos/add-vinyl.dto';
import { SystemLog } from '../logs/log.entity';
import { Op } from 'sequelize';
import { VinylSearch } from './vinyl-search';
import Stripe from 'stripe';
import { ConfigService } from '@nestjs/config';
import { EmailService } from './vinyls-email.service';
import { User } from '../users/user.entity';
import { PurchasedVinyl } from './purchased-vinyl.entity';
import { PurchaseResponse } from './types/purchaseResponse';
import { TO_CENTS } from '../constants';

@Injectable()
export class VinylsService {
    private stripe: Stripe;

    constructor(
        private configService: ConfigService,
        @InjectModel(Vinyl) private readonly vinylModel: typeof Vinyl,
        @InjectModel(User) private readonly userModel: typeof User,
        @InjectModel(PurchasedVinyl)
        private readonly purchasedVinylModel: typeof PurchasedVinyl,
        @InjectModel(SystemLog)
        private readonly logModel: typeof SystemLog,
        @Inject('EMAIL_SERVICE') private readonly emailService: EmailService
    ) {
        this.stripe = new Stripe(
            this.configService.get<string>('stripe.secret')
        );
    }

    public async createCheckoutSession(
        vinylId: string,
        userId: string
    ): Promise<PurchaseResponse> {
        const { email } = await this.userModel.findByPk(userId);
        const vinyl = await this.vinylModel.findByPk(vinylId);

        if (!vinyl) {
            throw new HttpException('Vinyl not found', HttpStatus.NOT_FOUND);
        }

        const stripeSession = await this.stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: vinyl.name,
                            description: vinyl.description,
                        },
                        unit_amount: vinyl.price * TO_CENTS,
                    },
                    quantity: 1,
                },
            ],
            customer_email: email,
            mode: 'payment',
            success_url: this.configService.get<string>(
                'stripe.completedOperation'
            ),
            cancel_url: this.configService.get<string>(
                'stripe.completedOperation'
            ),
            metadata: { userId, vinylId },
        });

        return {
            url: stripeSession.url,
            testcard: {
                number: '4242 4242 4242 4242',
                date: 'any future date',
                cvc: 'any 3 digits',
            },
        };
    }
    public async handlePaymentSuccess(
        session: Stripe.Checkout.Session
    ): Promise<void> {
        const userId = session.metadata.userId;
        const vinylId = session.metadata.vinylId;
        const vinyl = await this.vinylModel.findByPk(vinylId);

        if (!vinyl) {
            throw new HttpException('Vinyl not found', HttpStatus.NOT_FOUND);
        }

        await this.logModel.create({
            userId,
            entity: 'Vinyl',
            action: 'purchase',
            data: { vinylId, sessionId: session.id, status: 'success' },
            timestamp: new Date(),
        });
        const { name, description, price, authorName } = vinyl;
        await this.purchasedVinylModel.create({
            vinylId,
            userId,
            name,
            description,
            price,
            authorName,
        });

        const userEmail = session.customer_details.email;
        const subject = 'Payment Successful for Your Vinyl Purchase';
        const text = `Hello, your payment for the vinyl "${vinyl.name}" has been successfully processed. Thank you for your purchase!`;
        await this.emailService.sendEmail(userEmail, subject, text);

        console.log(`Payment successful for vinyl: ${vinyl.name}`);
    }

    public async handlePaymentFailure(
        session: Stripe.Checkout.Session
    ): Promise<void> {
        const userId = session.client_reference_id;
        const vinylId = session.metadata.vinylId;
        const vinyl = await this.vinylModel.findByPk(vinylId);

        if (!vinyl) {
            throw new HttpException('Vinyl not found', HttpStatus.NOT_FOUND);
        }

        await this.logModel.create({
            userId,
            entity: 'Vinyl',
            action: 'purchase_failed',
            data: { vinylId, sessionId: session.id, status: 'failed' },
            timestamp: new Date(),
        });

        const userEmail = session.customer_details.email;
        const subject = 'Payment Failed for Your Vinyl Purchase';
        const text = `Hello, unfortunately, your payment for the vinyl "${vinyl.name}" has failed. Please try again or contact support if the issue persists.`;
        await this.emailService.sendEmail(userEmail, subject, text);

        console.log(`Payment failed for vinyl: ${vinyl.name}`);
    }
    private async fetchVinyls(
        pagination: Pagination,
        nameQuery?: string,
        authorNameQuery?: string
    ): Promise<PaginationResponseDto<VinylDto>> {
        const {
            page = 1,
            limit = 5,
            sortBy = 'createdAt',
            order = 'DESC',
        } = pagination;

        const searchCondition =
            nameQuery || authorNameQuery
                ? {
                      where: {
                          [Op.or]: [
                              { name: { [Op.like]: `%${nameQuery}%` } },
                              {
                                  authorName: {
                                      [Op.like]: `%${authorNameQuery}%`,
                                  },
                              },
                          ],
                      },
                  }
                : {};

        const { count, rows } = await this.vinylModel.findAndCountAll({
            order: [
                [sortBy, order],
                [{ model: Review, as: 'reviews' }, 'createdAt', 'ASC'],
            ],
            limit,
            offset: (page - 1) * limit,
            include: [
                {
                    model: Review,
                    as: 'reviews',
                },
            ],
            ...searchCondition,
        });

        const vinyls = rows.map((vinyl: Vinyl) => {
            const firstReview = vinyl.reviews?.[0] || null;
            const averageScore =
                vinyl.reviews && vinyl.reviews.length > 0
                    ? +(
                          vinyl.reviews.reduce(
                              (sum, review) => sum + review.rating,
                              0
                          ) / vinyl.reviews.length
                      ).toFixed(1)
                    : 0;
            return new VinylDto(vinyl, firstReview, averageScore);
        });
        return new PaginationResponseDto(vinyls, count, page, limit);
    }

    public async getAllVinyls(
        pagination: Pagination
    ): Promise<PaginationResponseDto<VinylDto>> {
        return this.fetchVinyls(pagination);
    }

    public async searchVinyls(
        pagination: Pagination,
        { name, authorName }: VinylSearch
    ): Promise<PaginationResponseDto<VinylDto>> {
        return this.fetchVinyls(pagination, name, authorName);
    }

    public async addVinyl(
        addVinylDto: AddVinylDto,
        adminId: string
    ): Promise<VinylDto> {
        const newVinyl = await this.vinylModel.create({
            name: addVinylDto.name,
            description: addVinylDto.description,
            authorName: addVinylDto.authorName,
            price: addVinylDto.price,
        });

        await this.logModel.create({
            userId: adminId,
            entity: 'Vinyl',
            action: 'create',
            data: newVinyl,
            timestamp: new Date(),
        });
        return new VinylDto(newVinyl);
    }

    public async updateVinyl(
        addVinylDto: AddVinylDto,
        vinylId: string,
        adminId: string
    ): Promise<VinylDto> {
        const vinyl = await this.vinylModel.findByPk(vinylId);

        if (!vinyl) {
            throw new HttpException(
                'Vinyl with given id is not found',
                HttpStatus.NOT_FOUND
            );
        }

        await vinyl.update(addVinylDto);

        await this.logModel.create({
            userId: adminId,
            entity: 'Vinyl',
            action: 'update',
            data: vinyl,
            timestamp: new Date(),
        });

        return new VinylDto(vinyl);
    }

    public async deleteVinyl(
        vinylId: string,
        adminId: string
    ): Promise<string> {
        const vinyl = await this.vinylModel.findByPk(vinylId);

        if (!vinyl) {
            throw new HttpException(
                'Vinyl with given id is not found',
                HttpStatus.NOT_FOUND
            );
        }

        await vinyl.destroy();

        await this.logModel.create({
            userId: adminId,
            entity: 'Vinyl',
            action: 'delete',
            data: vinyl,
            timestamp: new Date(),
        });

        return `Vinyl was successfully deleted (vinylId: ${vinylId})`;
    }
}
