import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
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

@Injectable()
export class VinylsService {
    private stripe: Stripe;

    constructor(
        private configService: ConfigService,
        @InjectModel(Vinyl) private readonly vinylModel: typeof Vinyl,
        @InjectModel(SystemLog)
        private readonly logModel: typeof SystemLog
    ) {
        this.stripe = new Stripe(
            this.configService.get<string>('stripe.secret')
        );
    }

    public async createCheckoutSession(
        vinylId: string,
        userId: string
    ): Promise<{ url: string }> {
        const vinyl = await this.vinylModel.findByPk(vinylId);

        if (!vinyl) {
            throw new HttpException('Vinyl not found', HttpStatus.NOT_FOUND);
        }

        const session = await this.stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: vinyl.name,
                            description: vinyl.description,
                        },
                        unit_amount: vinyl.price * 100, // TODO make a constant, because Stripe expects price in cents
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `http://localhost:3000/payments/success`,
            cancel_url: `http://localhost:3000/payments/cancel`,
        });

        return { url: session.url };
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
