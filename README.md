# Vladyslav Gorchakov Homework4

## Project setup

```bash
$ npm install
```
## Compile and run the project

```bash
#building
$ npm run build
```
```bash
# development
$ npm run start
```
```bash
# watch mode
$ npm run start:dev
```
```bash
# production mode (run this after building the application)
$ npm run start:prod
```
## Additional scripts
```bash
#linting
$ npm run lint
```
```bash
#prettier
$ npm run format
```
```bash
#backup user data (run this after building the application)
$ npm run backup
```
```bash
# run all tests
$ npm run test 
```
```bash
# check coverage
$ npm run test:cov
```

## Endpoints
### Important information

- You can use Swagger UI for simple interaction with endpoints
- Just open localhost:3000/ in your browser
### Health endpoints

- GET /health - shows current version of package.json

### User endpoints
- POST /user/register - you need to provide email, firstName, lastName and password in body in json format, returns you a DTO of the created user
- POST /user/register - you need to provide email and password in body in json format, returns you token and a DTO of the authorized user
- GET /user/profile - (requires authorization), returns you a DTO of the authorized user
- PUT /user/profile - (requires authorization), you need to provide new firstName, lastName in body in json format, returns you a DTO of the updated user
### Posts endpoints
- GET /posts/ - (requires authorization), returns all posts
- GET /posts/:postId - (requires authorization), you need to provide postId in params,returns you a DTO of the post
- GET /posts/by-user/:userId - (requires authorization), you need to provide userId in params, returns an array of all posts created by the provided user
- GET /posts/by-user/me - (requires authorization), returns an array of all posts created by the authorized user
- POST /posts/ - (requires authorization), you need to provide title and description in body in json format, returns you a DTO of the created post
- PUT /posts/:postId - (requires authorization), you need to provide postId in params and title, description in body in json format, returns you a DTO of the updated post (you can modify only posts created by you)
- DELETE /posts/:postId - (requires authorization), you need to provide postId in params, returns you a message whether post is deleted (you can delete only posts created by you)
- PUT /posts/like:postId - (requires authorization), you need to provide postId in params, returns you a message that you liked/disliked a post
