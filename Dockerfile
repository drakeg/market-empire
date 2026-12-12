FROM node:20-alpine
WORKDIR /app
COPY . .
ENV PORT=3000 DATA_FILE=/data/company.json
VOLUME /data
EXPOSE 3000
CMD ["npm", "start"]
