# Vladyslav Gorchakov Homework3

## Scripts

- Build (npm run build): runs eslint, prettier with check flag and after creates build folder
- Start (npm run start): runs built program (run this AFTER 'build' script)
- Dev (npm run dev): runs ts-node using nodemon, so on every change in files it reruns the program
- Lint (npm run lint): runs eslint
- Prettier (npm run prettier:check): runs prettier with check flag
- Backup (npm run backup): creates backup of users.json

## Endpoints
### Important information
- Some endpoints require authorization with a token
- To get a token you need to login and copy it from the response
- Then if endpoint requires authorization you need to create header "Authorization"
- And put 'Bearer (YOURTOKEN)' in it without quotes and parentheses
### Health endpoints
- GET /health - shows current version of package.json
### User endpoints
- POST /user/register - you need to provide email, firstName, lastName and password in body in json format, returns you a DTO of the created user
- POST /user/register - you need to provide email and password in body in json format, returns you token and a DTO of the authorized user
- GET /user/profile - (requires authorization), returns you a DTO of the authorized user
- PUT /user/profile - (requires authorization), you need to provide new firstName, lastName in body in json format, returns you a DTO of the updated user
### Posts endpoints
- GET /posts/:postId - (requires authorization), you need to provide postId in params, returns you a DTO of the post
- GET /posts/by-user/:userId - (requires authorization), you need to provide userId in params, returns an array of all posts created by the provided user
- GET /posts/by-user/me - (requires authorization), returns an array of all posts created by the authorized user
- POST /posts/ - (requires authorization), you need to provide title and description in body in json format, returns you a DTO of the created post
- PUT /posts/:postId - (requires authorization), you need to provide postId in params and title, description in body in json format, returns you a DTO of the updated post (you can modify only posts created by you)
- DELETE /posts/:postId - (requires authorization), you need to provide postId in params, returns you a message whether post is deleted (you can delete only posts created by you)
