# Skaffold Production Configuration

This document describes the production configuration for deploying the Booking Platform using Skaffold.

## Overview

The production Skaffold configuration is designed for deploying to production Kubernetes clusters with:
- Production-optimized Docker images
- High availability with multiple replicas
- Horizontal Pod Autoscaling (HPA)
- Health checks and probes
- Security best practices
- Zero-downtime deployments

## Architecture

### Production Profile Features

1. **Multi-replica Deployments**: Each service runs with 3 replicas minimum for high availability
2. **Auto-scaling**: HPA configured for 3-10 replicas (web: 3-15) based on CPU/memory
3. **Rolling Updates**: Zero-downtime deployments with `maxUnavailable: 0`
4. **Health Checks**: Liveness and readiness probes for all services
5. **Security**: Non-root containers, dropped capabilities, security contexts
6. **Resource Management**: CPU and memory requests/limits defined
7. **Namespace Isolation**: Dedicated `booking-platform-prod` namespace

## File Structure

```
booking-platform/
├── skaffold.yaml                    # Main Skaffold config with dev and prod profiles
├── deploy-prod.sh                   # Production deployment script
├── k8s/
│   ├── *.yaml                      # Development manifests
│   └── prod/
│       ├── namespace.yaml          # Production namespace
│       ├── users-service.yaml      # Users service with HPA
│       ├── rooms-service.yaml      # Rooms service with HPA
│       ├── bookings-service.yaml   # Bookings service with HPA
│       └── web.yaml                # Web service with HPA
└── services/*/Dockerfile.prod      # Production Dockerfiles
```

## Prerequisites

1. **Required Tools**:
   - kubectl (configured for your cluster)
   - Skaffold v2.0+
   - Docker
   - Access to a container registry (optional, defaults to local)

2. **Kubernetes Cluster**:
   - Production Kubernetes cluster (GKE, EKS, AKS, or self-hosted)
   - Cluster should have metrics-server installed for HPA

3. **Docker Registry** (optional):
   - Configure `DOCKER_REGISTRY` environment variable
   - Default is `localhost:5000` for local testing

## Configuration

### Environment Variables

Set these before deployment:

```bash
# Optional: Docker registry (default: localhost:5000)
export DOCKER_REGISTRY="your-registry.io/your-project"

# Optional: Skaffold default repo
export SKAFFOLD_DEFAULT_REPO="your-registry.io/your-project"
```

### Skaffold Profiles

The `skaffold.yaml` includes two configurations:

1. **Default (Development)**:
   - Uses `Dockerfile.dev`
   - Local builds without push
   - File sync enabled
   - Port forwarding enabled
   - Single replica

2. **Production Profile** (`--profile prod`):
   - Uses `Dockerfile.prod`
   - Pushes to registry
   - No file sync
   - No port forwarding
   - Multiple replicas with HPA

## Deployment

### Quick Start

```bash
# Deploy to production
./deploy-prod.sh
```

The script will:
1. Check dependencies
2. Verify Kubernetes connection
3. Confirm correct cluster context
4. Create namespace if needed
5. Build and push images
6. Deploy to Kubernetes
7. Wait for rollout to complete
8. Show deployment status

### Manual Deployment

```bash
# 1. Verify cluster context
kubectl config current-context

# 2. Build and deploy
skaffold run --profile prod

# 3. Or build only
skaffold build --profile prod

# 4. Or deploy only (if images already built)
skaffold deploy --profile prod
```

### Development Mode

Skaffold dev mode is NOT recommended for production. For development:

```bash
# Development with hot-reload
skaffold dev

# Or with docker-compose
docker-compose -f docker-compose.dev.yml up
```

## Production Deployment Options

### 1. Initial Deployment

```bash
./deploy-prod.sh
```

### 2. Update Existing Deployment

```bash
# Make your code changes, then:
skaffold run --profile prod
```

### 3. Build Images Only

```bash
./deploy-prod.sh --build-only
# or
skaffold build --profile prod
```

### 4. Deploy Without Building

```bash
./deploy-prod.sh --deploy-only
# or
skaffold deploy --profile prod
```

### 5. Continuous Deployment

For CI/CD pipelines:

```bash
skaffold run \
  --profile prod \
  --default-repo=${DOCKER_REGISTRY} \
  --tag=${GIT_COMMIT_SHA}
```

## Kubernetes Resources

### Services Deployed

1. **users-service**: User management API
   - Port: 3001
   - Replicas: 3-10 (HPA)
   - Resources: 256Mi-512Mi RAM, 200m-500m CPU

2. **rooms-service**: Room management API
   - Port: 3002
   - Replicas: 3-10 (HPA)
   - Resources: 256Mi-512Mi RAM, 200m-500m CPU

3. **bookings-service**: Booking management API
   - Port: 3003
   - Replicas: 3-10 (HPA)
   - Resources: 256Mi-512Mi RAM, 200m-500m CPU
   - Depends on: users-service, rooms-service

4. **web**: Frontend application
   - Port: 80 (external), 3000 (internal)
   - Replicas: 3-15 (HPA)
   - Resources: 512Mi-1Gi RAM, 300m-1000m CPU
   - Type: LoadBalancer

### Auto-scaling Configuration

All services have HPA configured:

```yaml
minReplicas: 3 (web: 3)
maxReplicas: 10 (web: 15)
targetCPUUtilization: 70%
targetMemoryUtilization: 80%
```

## Monitoring and Operations

### View Deployment Status

```bash
# All resources
kubectl get all -n booking-platform-prod

# Pods
kubectl get pods -n booking-platform-prod

# Services
kubectl get svc -n booking-platform-prod

# HPA status
kubectl get hpa -n booking-platform-prod
```

### View Logs

```bash
# All pods for a service
kubectl logs -f -l app=users-service -n booking-platform-prod

# Specific pod
kubectl logs -f <pod-name> -n booking-platform-prod

# Previous container logs (after crash)
kubectl logs --previous <pod-name> -n booking-platform-prod
```

### Scaling

```bash
# Manual scaling (HPA will override this)
kubectl scale deployment/users-service --replicas=5 -n booking-platform-prod

# Disable HPA to prevent override
kubectl delete hpa users-service-hpa -n booking-platform-prod
```

### Rolling Updates

```bash
# Check rollout status
kubectl rollout status deployment/users-service -n booking-platform-prod

# View rollout history
kubectl rollout history deployment/users-service -n booking-platform-prod

# Rollback to previous version
kubectl rollout undo deployment/users-service -n booking-platform-prod

# Rollback to specific revision
kubectl rollout undo deployment/users-service --to-revision=2 -n booking-platform-prod
```

### Execute Commands in Pods

```bash
# Open shell in a pod
kubectl exec -it <pod-name> -n booking-platform-prod -- sh

# Run a command
kubectl exec <pod-name> -n booking-platform-prod -- node -v
```

## Troubleshooting

### Pods Not Starting

```bash
# Describe pod to see events
kubectl describe pod <pod-name> -n booking-platform-prod

# Check if images are pulling
kubectl get events -n booking-platform-prod --sort-by='.lastTimestamp'
```

### Image Pull Errors

```bash
# Verify image exists in registry
docker pull <image-name>

# Check image pull secrets (if using private registry)
kubectl get secrets -n booking-platform-prod
```

### Service Not Accessible

```bash
# Check service endpoints
kubectl get endpoints -n booking-platform-prod

# Port forward for testing
kubectl port-forward svc/users-service 3001:3001 -n booking-platform-prod
```

### HPA Not Scaling

```bash
# Check metrics-server is running
kubectl get deployment metrics-server -n kube-system

# Check HPA status
kubectl describe hpa users-service-hpa -n booking-platform-prod

# View current metrics
kubectl top pods -n booking-platform-prod
```

## Security Best Practices

The production configuration implements:

1. **Non-root Containers**: All containers run as user 1001
2. **Read-only Root Filesystem**: Where possible
3. **Dropped Capabilities**: All Linux capabilities dropped
4. **No Privilege Escalation**: Explicitly disabled
5. **Resource Limits**: CPU and memory limits prevent resource exhaustion
6. **Network Policies**: Can be added for additional isolation
7. **Secrets Management**: Use Kubernetes secrets for sensitive data

## Performance Tuning

### Adjust Resource Limits

Edit the deployment files in `k8s/prod/`:

```yaml
resources:
  requests:
    memory: "256Mi"  # Adjust based on actual usage
    cpu: "200m"
  limits:
    memory: "512Mi"
    cpu: "500m"
```

### Adjust HPA Thresholds

```yaml
metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70  # Adjust threshold
```

### Optimize Docker Images

The production Dockerfiles already use:
- Multi-stage builds
- Alpine base images
- Production-only dependencies
- Layer caching optimization

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Skaffold
        uses: hiberbee/github-action-skaffold@latest
        
      - name: Configure kubectl
        uses: azure/k8s-set-context@v1
        with:
          kubeconfig: ${{ secrets.KUBE_CONFIG }}
          
      - name: Deploy to Production
        run: |
          skaffold run --profile prod \
            --default-repo=${{ secrets.DOCKER_REGISTRY }} \
            --tag=${{ github.sha }}
```

## Cleanup

### Delete Production Deployment

```bash
# Delete all resources
skaffold delete --profile prod

# Or manually
kubectl delete namespace booking-platform-prod
```

### Delete Specific Service

```bash
kubectl delete deployment users-service -n booking-platform-prod
kubectl delete service users-service -n booking-platform-prod
kubectl delete hpa users-service-hpa -n booking-platform-prod
```

## Migration from Docker Compose

If migrating from docker-compose.prod.yml:

1. Images are built the same way using Dockerfile.prod
2. Environment variables are defined in k8s manifests
3. Service discovery uses Kubernetes DNS (service-name.namespace.svc.cluster.local)
4. Health checks are converted to liveness/readiness probes
5. Multiple replicas replace single containers
6. Load balancing is handled by Kubernetes services

## Additional Resources

- [Skaffold Documentation](https://skaffold.dev/)
- [Kubernetes Best Practices](https://kubernetes.io/docs/concepts/configuration/overview/)
- [HPA Documentation](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/)
- [Docker Multi-stage Builds](https://docs.docker.com/develop/develop-images/multistage-build/)

## Support

For issues or questions:
1. Check logs: `kubectl logs -f -l app=<service> -n booking-platform-prod`
2. Check events: `kubectl get events -n booking-platform-prod`
3. Review this documentation
4. Check Skaffold logs for build/deploy issues
