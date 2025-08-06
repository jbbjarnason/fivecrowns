FROM node:18-alpine
WORKDIR /usr/src/app
RUN apk add --no-cache git

COPY . ./

RUN npm install --production

# Build TypeScript (if needed)
RUN npm install -g typescript && tsc

EXPOSE 2567
CMD ["node", "dist/index.js"]