# =============================================================
# Stage 1 — BUILD
# Node image installs dependencies and builds the React app
# =============================================================
FROM node:20-alpine AS build

WORKDIR /app

# Copy package files first — npm install layer is cached
# and only re-runs when package.json or package-lock.json changes
COPY package.json package-lock.json ./
RUN npm ci --quiet

# Copy source and build for production
COPY . .
RUN npm run build

# =============================================================
# Stage 2 — RUNTIME
# Minimal Nginx Alpine image serves the static build output
# Final image size: ~25 MB vs ~400 MB for the build stage
# =============================================================
FROM nginx:1.27-alpine AS runtime

# Remove default Nginx placeholder page
RUN rm -rf /usr/share/nginx/html/*

# Copy the React build output from the build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy our custom Nginx config (handles React Router + API proxy)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
