# Stage 1: Builder
FROM node:alpine AS builder

WORKDIR /app

# Copy dependency files
COPY package.json ./
COPY package-lock.json ./

# Install all dependencies, including devDependencies for building
RUN npm install

# Copy source code and config files
COPY . .

# Compile TypeScript to JavaScript
RUN npm run build

# Stage 2: Production
FROM node:alpine

WORKDIR /app

# Copy dependency files
COPY package.json ./

# Install only production dependencies
RUN npm install --omit=dev

# Copy compiled code from the builder stage
COPY --from=builder /app/dist ./dist

EXPOSE 3333

# Command to run the application
CMD [ "node", "dist/server.js" ]
