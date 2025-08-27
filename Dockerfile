# Use official Node.js image for build
FROM node:18-alpine AS build

WORKDIR /app

# Copy package.json & package-lock.json
COPY package*.json ./
RUN npm install

# Copy frontend source code
COPY . .
RUN npm run build
RUN ls -la /app/dist  # Debug: Verify dist directory

# Use Nginx for serving static files
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]