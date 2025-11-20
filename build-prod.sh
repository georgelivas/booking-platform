#!/bin/bash

# Production Docker Build Script
# This script builds all production Docker images with proper tagging

set -e

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
REGISTRY=${DOCKER_REGISTRY:-""}
TAG=${DOCKER_TAG:-"latest"}

echo -e "${BLUE}Building production Docker images...${NC}"
echo -e "${BLUE}Registry: ${REGISTRY:-local}${NC}"
echo -e "${BLUE}Tag: ${TAG}${NC}"
echo ""

# Build users-service
echo -e "${GREEN}Building users-service...${NC}"
docker build \
  -f services/users-service/Dockerfile.prod \
  -t ${REGISTRY}users-service:${TAG} \
  --build-arg NODE_ENV=production \
  services/users-service

# Build rooms-service
echo -e "${GREEN}Building rooms-service...${NC}"
docker build \
  -f services/rooms-service/Dockerfile.prod \
  -t ${REGISTRY}rooms-service:${TAG} \
  --build-arg NODE_ENV=production \
  services/rooms-service

# Build bookings-service
echo -e "${GREEN}Building bookings-service...${NC}"
docker build \
  -f services/bookings-service/Dockerfile.prod \
  -t ${REGISTRY}bookings-service:${TAG} \
  --build-arg NODE_ENV=production \
  services/bookings-service

# Build web
echo -e "${GREEN}Building web...${NC}"
docker build \
  -f web/Dockerfile.prod \
  -t ${REGISTRY}web:${TAG} \
  web

echo ""
echo -e "${GREEN}✓ All images built successfully!${NC}"
echo ""
echo "Images created:"
echo "  - ${REGISTRY}users-service:${TAG}"
echo "  - ${REGISTRY}rooms-service:${TAG}"
echo "  - ${REGISTRY}bookings-service:${TAG}"
echo "  - ${REGISTRY}web:${TAG}"
echo ""
echo "To run locally:"
echo "  docker-compose -f docker-compose.prod.yml up"
echo ""
echo "To push to registry:"
echo "  docker push ${REGISTRY}users-service:${TAG}"
echo "  docker push ${REGISTRY}rooms-service:${TAG}"
echo "  docker push ${REGISTRY}bookings-service:${TAG}"
echo "  docker push ${REGISTRY}web:${TAG}"
