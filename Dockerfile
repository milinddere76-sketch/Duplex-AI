# Stage 1: Build the Vite Application
FROM node:20-slim as build

WORKDIR /app

# Copy dependency files and install
COPY package*.json ./
RUN npm install

# Copy source code and build
COPY . .
RUN npm run build

# Stage 2: Serve with Nginx for Production Performance
FROM nginx:alpine

# Copy the build output to Nginx static folder
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration with Security Headers (COOP/COEP)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
