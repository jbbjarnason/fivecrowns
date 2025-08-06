FROM node:18-bullseye-slim
WORKDIR /usr/src/app

# Install Debian build dependencies for mediasoup
RUN apt-get update && apt-get install -y \
    build-essential \
    python3 \
    python3-pip \
    pkg-config \
    libavformat-dev \
    libavcodec-dev \
    libavutil-dev \
    libopus-dev \
    libvpx-dev \
    libsrtp2-dev \
    libssl-dev \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

COPY . ./
RUN npm install

# Build
RUN npm install -g typescript && tsc

EXPOSE 4443
CMD ["node", "dist/index.js"]