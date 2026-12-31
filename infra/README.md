# Infrastructure

```
Browser -> Cloudflare Workers -> Cloud Run -> Neon
           Next.js              Go API       PostgreSQL
```

Cloud Run requires an ID token, so users reach the API only through the Worker. The Worker is served only at `lean-canvas.jp`, behind the WAF of its zone; `workers.dev` is disabled because the WAF does not cover it.

## Stacks

Apply in this order.

| Stack | Manages |
|---|---|
| [neon/database](neon/database) | Neon project |
| [grafana/cloud](grafana/cloud) | Grafana Cloud stack |
| [gcp/api](gcp/api) | Cloud Run, Artifact Registry, Secret Manager, service accounts, alert policies |
| [cloudflare/web](cloudflare/web) | Worker, custom domain, WAF rules |

## Setup

Run every command in this file in the repository root.

1. Create a private, versioned GCS bucket `lean-canvas-terraform-state`. The state holds secrets.
2. Replace every `CHANGE_ME` in the `vars/default.tfvars` files.
3. Add the domain to Cloudflare, and give the Cloudflare API token these permissions: Workers Scripts Edit for the account, and Zone Read, Workers Routes Edit, DNS Edit, Zone WAF Edit and Zone Settings Edit for the zone.
4. Copy `.env.example` to `.env` in `neon/`, `cloudflare/` and `grafana/`, fill them in and run `direnv allow`.
5. Run `gcloud auth application-default login`.
6. In the Grafana Cloud portal, create an access policy token with `stacks:read`, `stacks:write`, `stacks:delete`, `accesspolicies:read`, `accesspolicies:write` and `accesspolicies:delete` for `grafana/.env`. Set `region_slug` to one of the slugs of `curl -H "Authorization: Bearer $GRAFANA_CLOUD_ACCESS_POLICY_TOKEN" https://grafana.com/api/stack-regions`.

An organization on the free plan has room for one stack, and signing up may have created it already. Import it instead of creating another, with `stack_slug` set to its slug:

```sh
terraform -chdir=infra/grafana/cloud import -var-file=vars/default.tfvars grafana_cloud_stack.main <slug>
```

## Apply

```sh
terraform -chdir=infra/<provider>/<context> init
terraform -chdir=infra/<provider>/<context> plan -var-file=vars/default.tfvars
terraform -chdir=infra/<provider>/<context> apply -var-file=vars/default.tfvars
```

## Deploy the API

```sh
make migrate/up db=neon
make -C backend image/push
```

Set the printed `image_tag` in [gcp/api/vars/default.tfvars](gcp/api/vars/default.tfvars), then [apply](#apply) `gcp/api`.

The very first time, there is no repository to push to yet. Create it before the commands above:

```sh
terraform -chdir=infra/gcp/api apply -var-file=vars/default.tfvars -target=google_artifact_registry_repository.main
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

Once, after both are deployed. **This lets anyone who reaches the site sign up.**

```sh
terraform -chdir=infra/gcp/api output -raw api_origin | (cd frontend && pnpm exec wrangler secret put API_ORIGIN)
terraform -chdir=infra/gcp/api output -raw worker_credentials | (cd frontend && pnpm exec wrangler secret put WORKER_CREDENTIALS)
```
