# Infrastructure

```
Browser -> Cloudflare Workers -> Cloud Run -> Neon
           Next.js              Go API       PostgreSQL
```

Cloud Run requires an ID token, so users reach the API only through the Worker. Without a domain, `workers.dev` has no WAF or rate limit.

## Stacks

Apply in this order.

| Stack | Manages |
|---|---|
| [neon/database](neon/database) | Neon project |
| [gcp/api](gcp/api) | Cloud Run, Artifact Registry, Secret Manager, service accounts |
| [cloudflare/web](cloudflare/web) | Worker |

## Setup

Run every command in this file in the repository root.

1. Create a private, versioned GCS bucket `lean-canvas-terraform-state`. The state holds secrets.
2. Replace every `CHANGE_ME` in the `terraform.tfvars` files.
3. Copy `.env.example` to `.env` in `neon/` and `cloudflare/`, fill them in and run `direnv allow`.
4. Run `gcloud auth application-default login`.

## Apply

```sh
terraform -chdir=infra/<provider>/<context> init
terraform -chdir=infra/<provider>/<context> plan
terraform -chdir=infra/<provider>/<context> apply
```

## Deploy the API

```sh
make migrate/up db=neon

gcloud auth configure-docker <region>-docker.pkg.dev
IMAGE="$(terraform -chdir=infra/gcp/api output -raw image_repository)/api:$(git rev-parse --short HEAD)"
docker build --platform linux/amd64 -t "$IMAGE" backend
docker push "$IMAGE"
gcloud run deploy lean-canvas-api --image "$IMAGE" --region <region> --project <project id>
```

To call it with your own account, run the proxy and set `API_ORIGIN=http://localhost:8888` for `pnpm dev`:

```sh
gcloud run services proxy lean-canvas-api --region <region> --project <project id> --port 8888
```

## Deploy the web app

```sh
(cd frontend && pnpm cf:build && pnpm cf:deploy)
```

## Connect the web app to the API

Once, after both are deployed. **This lets anyone with the `workers.dev` URL sign up.**

```sh
terraform -chdir=infra/gcp/api output -raw api_origin | (cd frontend && pnpm exec wrangler secret put API_ORIGIN)
terraform -chdir=infra/gcp/api output -raw worker_credentials | (cd frontend && pnpm exec wrangler secret put WORKER_CREDENTIALS)
```
