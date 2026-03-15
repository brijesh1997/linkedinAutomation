FROM node:18-alpine

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install --production

# Dashboard folder contents
COPY dashboard/ dashboard/
# Models folder is required by the dashboard code
COPY models/ models/

EXPOSE 8080
CMD [ "npm", "start" ]
