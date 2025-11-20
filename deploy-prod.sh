#!/bin/bash

# Production Deployment Script for Booking Platform
# This script deploys the application to production using Skaffold

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
DOCKER_REGISTRY="${DOCKER_REGISTRY:-localhost:5000}"  # Default to local registry
NAMESPACE="booking-platform-prod"

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Booking Platform - Production Deployment${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# Function to print colored messages
print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if required tools are installed
check_dependencies() {
    print_info "Checking dependencies..."

    local deps=("kubectl" "skaffold" "docker")
    for dep in "${deps[@]}"; do
        if ! command -v "$dep" &> /dev/null; then
            print_error "$dep is not installed. Please install it first."
            exit 1
        fi
    done

    print_info "All dependencies are installed."
}

# Verify Kubernetes connection
check_k8s_connection() {
    print_info "Verifying Kubernetes connection..."

    if ! kubectl cluster-info &> /dev/null; then
        print_error "Cannot connect to Kubernetes cluster. Please check your kubeconfig."
        exit 1
    fi

    local context=$(kubectl config current-context)
    print_warning "Current Kubernetes context: ${context}"

    read -p "Is this the correct production cluster? (yes/no): " confirm
    if [[ "$confirm" != "yes" ]]; then
        print_error "Deployment cancelled. Please switch to the correct context."
        exit 1
    fi
}

# Create namespace if it doesn't exist
create_namespace() {
    print_info "Creating namespace if it doesn't exist..."

    if kubectl get namespace "$NAMESPACE" &> /dev/null; then
        print_info "Namespace $NAMESPACE already exists."
    else
        kubectl create namespace "$NAMESPACE"
        print_info "Namespace $NAMESPACE created."
    fi
}

# Tag images with registry prefix if needed
tag_images() {
    if [[ "$DOCKER_REGISTRY" != "localhost:5000" ]]; then
        print_info "Tagging images for registry: $DOCKER_REGISTRY"
        export SKAFFOLD_DEFAULT_REPO="$DOCKER_REGISTRY"
    fi
}

# Deploy using Skaffold
deploy_with_skaffold() {
    print_info "Starting production deployment with Skaffold..."

    # Use Skaffold with production profile
    if [[ "$1" == "--build-only" ]]; then
        print_info "Building images only..."
        skaffold build --profile prod
    elif [[ "$1" == "--deploy-only" ]]; then
        print_info "Deploying without building..."
        skaffold deploy --profile prod
    else
        print_info "Building and deploying..."
        skaffold run --profile prod
    fi
}

# Verify deployment
verify_deployment() {
    print_info "Verifying deployment..."

    # Wait for deployments to be ready
    local deployments=("users-service" "rooms-service" "bookings-service" "web")

    for deployment in "${deployments[@]}"; do
        print_info "Waiting for $deployment to be ready..."
        kubectl rollout status deployment/"$deployment" -n "$NAMESPACE" --timeout=5m
    done

    print_info "All deployments are ready!"
}

# Show deployment status
show_status() {
    print_info "Deployment Status:"
    echo ""
    kubectl get pods -n "$NAMESPACE"
    echo ""
    kubectl get services -n "$NAMESPACE"
    echo ""
    kubectl get hpa -n "$NAMESPACE"
}

# Main execution
main() {
    check_dependencies
    check_k8s_connection
    create_namespace
    tag_images
    deploy_with_skaffold "$@"
    verify_deployment
    show_status

    echo ""
    print_info "================================================"
    print_info "Production deployment completed successfully!"
    print_info "================================================"
    echo ""
    print_info "To view logs: kubectl logs -f -l app=<service-name> -n $NAMESPACE"
    print_info "To view pods: kubectl get pods -n $NAMESPACE"
    print_info "To scale: kubectl scale deployment/<service-name> --replicas=<count> -n $NAMESPACE"
}

# Run main function with all arguments
main "$@"
