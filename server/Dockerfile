FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
# Install all dependencies including devDependencies for building
# Since we removed nodemon, this is fine.
RUN npm install

COPY . .

# Generate Prisma/Client if needed (we removed it, but good practice if it comes back)
# RUN npx prisma generate

RUN npm run build

# --- Production Image ---
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
# Only production dependencies
RUN npm install --only=production

COPY --from=builder /app/dist ./dist
# If we had prisma, we'd copy the generated client here too
# COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Environment variables should be passed at runtime, but we can set defaults
ENV PORT=5000
EXPOSE 5000

CMD ["npm", "start"]
