import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export const initSwagger = (app) => {
    const config = new DocumentBuilder()
        .setTitle('LeverX courses')
        .setDescription('')
        .setVersion('1.0')
        .addBearerAuth(
            {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
            },
            'access-token'
        )
        .build();
    const documentFactory = () => SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('', app, documentFactory);
};
