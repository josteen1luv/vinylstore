import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HttpStatus } from '@nestjs/common';
import { Response } from 'express';

describe('HealthController', () => {
    let controller: HealthController;
    let mockResponse: Partial<Response>;

    beforeEach(async () => {
        mockResponse = {
            set: jest.fn(),
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [HealthController],
        }).compile();

        controller = module.get<HealthController>(HealthController);
    });

    it('should return health status with version', async () => {
        await controller.health(mockResponse as Response);

        expect(mockResponse.set).toHaveBeenCalledWith({
            'Content-Type': 'application/json',
            'X-Powered-By': 'Node.js',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            Connection: 'keep-alive',
            Date: expect.any(String),
        });
        expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.OK);
        expect(mockResponse.json).toHaveBeenCalledWith({ version: '1.0.0' });
    });
});
