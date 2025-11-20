# Production Docker Setup

This document explains the production Docker configuration for the booking platform.

## Overview

Production Dockerfiles have been created for all services with the following optimizations:

### Multi-Stage Builds
All services use multi-stage builds to minimize final image size and improve security:
- **Stage 1 (Dependencies)**: Installs only production dependencies
- **Stage 2 (Production)**: Copies dependencies and source code, runs as non-root user

### Layer Caching Strategy

Dockerfiles are structured to maximize build cache efficiency:

1. **Package files copied first** - `COPY package.json` before source code
2. **Dependencies installed in separate layer** - Changes to source don't invalidate dependency cache
3. **Source code copied last** - Most frequently changing files are in the last layer

### Security Features

- **Non-root user**: All services run as user `nodejs` (UID 1001)
- **Minimal base image**: Using `node:18-alpine` for smaller attack surface
- **Production dependencies only**: Dev dependencies excluded
- **Security headers**: Web app includes security headers in nginx config

### Health Checks

All services include Docker health checks:
- **Interval**: 30 seconds
- **Timeout**: 3 seconds
- **Retries**: 3
- **Start period**: 5 seconds

## File Structure

```
├── services/
│   ├── users-service/
│   │   ├── Dockerfile.prod          # Production Dockerfile
│   │   └── .dockerignore.prod       # Production ignore file
│   ├── rooms-service/
│   │   ├── Dockerfile.prod
│   │   └── .dockerignore.prod
│   └── bookings-service/
│       ├── Dockerfile.prod
│       └── .dockerignore.prod
├── web/
│   ├── Dockerfile.prod              # Multi-stage: build + nginx
│   └── .dockerignore.prod
├── build-prod.sh                    # Build script for all images
└── docker-compose.prod.yml          # Production compose file
```

## Building Images

### Build All Services

```bash
# Build all production images with default tag
./build-prod.sh

# Build with custom tag
DOCKER_TAG=v1.0.0 ./build-prod.sh

# Build with registry prefix
DOCKER_REGISTRY=myregistry.io/ DOCKER_TAG=v1.0.0 ./build-prod.sh
```

### Build Individual Services

```bash
# Users service
docker build -f services/users-service/Dockerfile.prod \
  -t users-service:latest \
  services/users-service

# Rooms service
docker build -f services/rooms-service/Dockerfile.prod \
  -t rooms-service:latest \
  services/rooms-service

# Bookings service
docker build -f services/bookings-service/Dockerfile.prod \
  -t bookings-service:latest \
  services/bookings-service

# Web app
docker build -f web/Dockerfile.prod \
  -t web:latest \
  web
```

## Running Locally

### Using Docker Compose

```bash
# Start all services in production mode
docker-compose -f docker-compose.prod.yml up

# Start in detached mode
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Stop services
docker-compose -f docker-compose.prod.yml down
```

### Using Docker Run

```bash
# Users service
docker run -d -p 3001:3001 --name users-service users-service:latest

# Rooms service
docker run -d -p 3002:3002 --name rooms-service rooms-service:latest

# Bookings service (requires other services)
docker run -d -p 3003:3003 \
  -e USERS_SERVICE_URL=http://users-service:3001 \
  -e ROOMS_SERVICE_URL=http://rooms-service:3002 \
  --link users-service \
  --link rooms-service \
  --name bookings-service \
  bookings-service:latest

# Web app
docker run -d -p 3000:3000 --name web web:latest
```

## Image Sizes

Approximate production image sizes:

- **users-service**: ~120 MB
- **rooms-service**: ~120 MB
- **bookings-service**: ~125 MB (includes axios)
- **web**: ~25 MB (nginx + static assets)

## Service Details

### Node.js Services (users, rooms, bookings)

**Base Image**: `node:18-alpine`

**Optimizations**:
- Multi-stage build separates dependencies from production
- Only production dependencies installed (`npm ci --only=production`)
- npm cache cleaned to reduce layer size
- Runs as non-root user for security
- Health checks verify service availability

**Ports**:
- users-service: 3001
- rooms-service: 3002
- bookings-service: 3003

### Web App

**Base Images**:
- Build stage: `node:18-alpine`
- Production stage: `nginx:1.25-alpine`

**Optimizations**:
- Build stage compiles React app with Vite
- Production stage serves static files with nginx
- Gzip compression enabled
- SPA routing configured (all routes → index.html)
- Security headers included
- Only ~25 MB final image size

**Port**: 3000

## Environment Variables

### Bookings Service

Required environment variables for production:

```bash
NODE_ENV=production
USERS_SERVICE_URL=http://users-service:3001
ROOMS_SERVICE_URL=http://rooms-service:3002
```

### All Services

Optional environment variable:

```bash
NODE_ENV=production  # Set automatically in Dockerfiles
```

## Pushing to Registry

### Docker Hub

```bash
# Tag images
docker tag users-service:latest username/users-service:v1.0.0
docker tag rooms-service:latest username/rooms-service:v1.0.0
docker tag bookings-service:latest username/bookings-service:v1.0.0
docker tag web:latest username/web:v1.0.0

# Push images
docker push username/users-service:v1.0.0
docker push username/rooms-service:v1.0.0
docker push username/bookings-service:v1.0.0
docker push username/web:v1.0.0
```

### Private Registry

```bash
# Build with registry prefix
DOCKER_REGISTRY=myregistry.io/ DOCKER_TAG=v1.0.0 ./build-prod.sh

# Push to registry
docker push myregistry.io/users-service:v1.0.0
docker push myregistry.io/rooms-service:v1.0.0
docker push myregistry.io/bookings-service:v1.0.0
docker push myregistry.io/web:v1.0.0
```

## Best Practices

### Layer Caching

The Dockerfiles are optimized for build cache efficiency:

1. **Package files first**: `COPY package.json` happens before source code copy
2. **Dependencies separate**: Dependencies are installed in a separate layer
3. **Source last**: Source code is copied in the final layer

This means:
- Changing source code doesn't invalidate dependency cache
- Builds are much faster when only code changes
- Full rebuild only needed when dependencies change

### .dockerignore Files

Production `.dockerignore.prod` files exclude:
- Development files (Dockerfile.dev, nodemon.json)
- Tests (__tests__, *.test.js, coverage)
- Git files (.git, .gitignore)
- IDE files (.vscode, .idea)
- Environment files (.env)
- Build artifacts (node_modules - will be installed fresh)

To use production ignore files:

```bash
# Copy .dockerignore.prod to .dockerignore before building
cp services/users-service/.dockerignore.prod services/users-service/.dockerignore

# Or specify in build command (Docker 20.10+)
docker build --file Dockerfile.prod --build-context .dockerignore=.dockerignore.prod
```

### Security

All production images follow security best practices:
- ✅ Non-root user (nodejs:1001)
- ✅ Minimal base image (alpine)
- ✅ No dev dependencies in production
- ✅ Health checks included
- ✅ Security headers (web app)
- ✅ Latest stable versions

## Troubleshooting

### Build Fails

```bash
# Clear Docker cache and rebuild
docker builder prune -a
./build-prod.sh
```

### Health Check Failing

```bash
# Check service logs
docker logs <container-name>

# Test health check manually
docker exec <container-name> node -e "require('http').get('http://localhost:3001/users', (r) => {console.log(r.statusCode)})"
```

### Image Too Large

```bash
# Analyze image layers
docker history users-service:latest

# Check image size
docker images | grep booking-platform
```

## Next Steps

These production Dockerfiles are ready to be used with:
- Kubernetes deployments
- Docker Swarm
- Cloud container services (AWS ECS, Google Cloud Run, Azure Container Instances)
- CI/CD pipelines

For Kubernetes deployment, update your manifests to reference these production images.
