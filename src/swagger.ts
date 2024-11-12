import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import appConfig from './config';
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
        .addOAuth2({
            type: 'oauth2',
            flows: {
                authorizationCode: {
                    authorizationUrl: appConfig().google.redirectUrl,
                    scopes: {},
                },
            },
        })
        .build();
    const documentFactory = () => SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('', app, documentFactory, {
        swaggerOptions: {
            persistAuthorization: true,
        },
    });
};
