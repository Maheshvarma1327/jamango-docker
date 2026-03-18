# jamango-backend/Dockerfile

# Stage 1: Build & Install dependencies
FROM node:20-alpine AS builder
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies using npm ci for deterministic installs
RUN npm ci

# Copy the rest of the application code
COPY . .

# Stage 2: Production Image
FROM node:20-alpine
WORKDIR /app

# Set environment variable to production
ENV NODE_ENV=production

# Copy the code and installed node_modules from the builder stage
COPY --from=builder /app ./

# Expose the API port
EXPOSE 5000

# Run as a non-root user for better security
USER node

# Start the server
CMD ["npm", "start"]
