FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

FROM oven/bun:1
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0 DATA_DIR=/app/data DATABASE_URL=file:/app/data/app.db
COPY --from=build /app /app
RUN mkdir -p /app/data/audio
EXPOSE 3000
# Apply pending migrations, then serve. Mount a volume on /app/data (database + audio files).
CMD ["sh", "-c", "bun run db:migrate && bun --bun run start"]
