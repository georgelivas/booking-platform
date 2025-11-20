# Skaffold Production - Quick Start Guide

## Prerequisites

1. **Container Registry** (for production deployments):
   - Docker Hub: `export SKAFFOLD_DEFAULT_REPO=docker.io/your-username`
   - Google Container Registry: `export SKAFFOLD_DEFAULT_REPO=gcr.io/your-project`
   - AWS ECR: `export SKAFFOLD_DEFAULT_REPO=123456789.dkr.ecr.region.amazonaws.com`
   - Azure ACR: `export SKAFFOLD_DEFAULT_REPO=yourregistry.azurecr.io`

2. **Kubernetes Cluster**:
   - Ensure kubectl is configured: `kubectl cluster-info`
   - Verify you're on the correct context: `kubectl config current-context`

## Quick Deploy

### For Local Kubernetes (Docker Desktop, Minikube, Kind) - RECOMMENDED FOR TESTING

```bash
# Use the prod-local profile (no registry push required)
skaffold run --profile prod-local
```

This will:
- Build production Docker images locally
- Deploy to `booking-platform-prod` namespace
- Create 3 replicas per service with auto-scaling
- Set up all health checks and security contexts

### For Production Cloud Deployments

#### Option 1: Using the Deployment Script (Recommended)

```bash
# Set your registry
export SKAFFOLD_DEFAULT_REPO=your-registry.io/your-project

# Deploy
./deploy-prod.sh
```

#### Option 2: Manual Skaffold Commands

```bash
# Set your registry
export SKAFFOLD_DEFAULT_REPO=your-registry.io/your-project

# Build and deploy
skaffold run --profile prod

# Or just build
skaffold build --profile prod

# Or just deploy (if images already exist)
skaffold deploy --profile prod
```

## Common Commands

```bash
# View deployment status
kubectl get all -n booking-platform-prod

# View logs
kubectl logs -f -l app=users-service -n booking-platform-prod

# View HPA status
kubectl get hpa -n booking-platform-prod

# Scale manually
kubectl scale deployment/users-service --replicas=5 -n booking-platform-prod

# Delete deployment
skaffold delete --profile prod
```

## Troubleshooting

### "repository does not exist or may require authorization"

You need to:
1. Set `SKAFFOLD_DEFAULT_REPO` environment variable
2. Authenticate with your registry:
   - Docker Hub: `docker login`
   - GCR: `gcloud auth configure-docker`
   - ECR: `aws ecr get-login-password | docker login ...`
   - ACR: `az acr login --name yourregistry`

### "push access denied"

Ensure you have push permissions to the registry.

### Images not pulling in Kubernetes

Create an image pull secret if using private registry:
```bash
kubectl create secret docker-registry regcred \
  --docker-server=your-registry \
  --docker-username=your-username \
  --docker-password=your-password \
  -n booking-platform-prod
```

Then update deployments to use it (add to pod spec):
```yaml
imagePullSecrets:
  - name: regcred
```

## Development vs Production

| Feature | Development | Production |
|---------|-------------|------------|
| Command | `skaffold dev` | `skaffold run --profile prod` |
| Dockerfile | `Dockerfile.dev` | `Dockerfile.prod` |
| Replicas | 1 | 3 (min) with HPA |
| File Sync | Enabled | Disabled |
| Port Forward | Enabled | Disabled |
| Push to Registry | No | Yes |
| Namespace | default | booking-platform-prod |
| Auto-scaling | No | Yes (HPA) |

## Next Steps

For detailed information, see [SKAFFOLD_PRODUCTION.md](./SKAFFOLD_PRODUCTION.md)
