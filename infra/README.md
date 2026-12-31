# Infrastructure

```
Browser -> Cloudflare Workers -> Cloud Run -> Neon
           Next.js              Go API       PostgreSQL
```

Cloud Run requires an ID token, so users reach the API only through the Worker. The Worker is served only at `lean-canvas.jp`, behind the WAF of its zone; `workers.dev` is disabled because the WAF does not cover it.

## Stacks

Apply in this order. Merging to `main` [applies](#cicd) all but `gcp/cicd`.

| Stack | Manages |
|---|---|
| [neon/database](neon/database) | Neon project |
| [grafana/cloud](grafana/cloud) | Grafana Cloud stack |
| [gcp/api](gcp/api) | Cloud Run, Artifact Registry, Secret Manager, service accounts, alert policies |
| [cloudflare/web](cloudflare/web) | Worker, custom domain, WAF rules |
| [gcp/cicd](gcp/cicd) | Identities of GitHub Actions. Applied by hand only. |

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

By hand, when CI/CD cannot be used:

```sh
terraform -chdir=infra/<provider>/<context> init
terraform -chdir=infra/<provider>/<context> plan -var-file=vars/default.tfvars
terraform -chdir=infra/<provider>/<context> apply -var-file=vars/default.tfvars
```

## CI/CD

A pull request checks the format and validity of the modules and comments the plans of `grafana/cloud`, `gcp/api` and `cloudflare/web`. `neon/database` is not planned: Neon has no read-only API key.

Merging applies, without another approval. A plan that deletes or replaces anything stops the run. If that is intended, run the workflow "infra CD" on `main` with `allow_destroy` checked.

### Release the API

1. Merge the change of `backend/`. It migrates Neon and pushes the image, without releasing it.
2. Merge a pull request that sets the printed `image_tag` in [gcp/api/vars/default.tfvars](gcp/api/vars/default.tfvars).

Migrations reach production before the API that needs them, so each must work with the API that is running. Drop or rename only what the released API no longer uses.

### Set up CI/CD

Once, after the other stacks are applied.

1. Apply `gcp/api` by hand, so that its state has the outputs that `gcp/cicd` reads, then apply `gcp/cicd`.
2. In the settings of the repository, create the environment `production` and limit its deployment branches to `main`.
3. Add the repository variables. `terraform -chdir=infra/gcp/cicd output` prints the values of the first five.

   | Variable | Value |
   |---|---|
   | `GCP_WORKLOAD_IDENTITY_PROVIDER` | `workload_identity_provider` |
   | `GCP_PLAN_SERVICE_ACCOUNT` | `plan_service_account` |
   | `GCP_APPLY_SERVICE_ACCOUNT` | `apply_service_account` |
   | `GCP_BACKEND_SERVICE_ACCOUNT` | `backend_service_account` |
   | `GCP_IMAGE_REPOSITORY` | `image_repository` |
   | `CLOUDFLARE_ACCOUNT_ID` | `account_id` of [cloudflare/web](cloudflare/web/vars/default.tfvars) |

4. Add the secrets, each with its own token.

   | Secret | Of | Permissions |
   |---|---|---|
   | `CLOUDFLARE_READ_API_TOKEN` | Repository | Read of Workers Scripts for the account, and of Zone, Workers Routes, DNS, Zone WAF and Zone Settings for the zone |
   | `GRAFANA_CLOUD_READ_ACCESS_POLICY_TOKEN` | Repository | `stacks:read`, `accesspolicies:read` |
   | `NEON_API_KEY` | `production` | A Neon API key |
   | `GRAFANA_CLOUD_ACCESS_POLICY_TOKEN` | `production` | As in [Setup](#setup) |
   | `CLOUDFLARE_API_TOKEN` | `production` | As in [Setup](#setup) |
   | `CLOUDFLARE_WORKERS_API_TOKEN` | `production` | Workers Scripts Edit for the account |

5. Protect `main`: require a pull request and the checks `backend result`, `frontend result` and `infra result`.

## Deploy the API

By hand, when CI/CD cannot be used, with `IMAGE_REPOSITORY` set as in [backend/.env.example](../backend/.env.example):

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

Merging to `main` deploys it. By hand:

```sh
(cd frontend && pnpm cf:build && pnpm cf:deploy)
```

## Connect the web app to the API

Once, after both are deployed. **This lets anyone who reaches the site sign up.**

```sh
terraform -chdir=infra/gcp/api output -raw api_origin | (cd frontend && pnpm exec wrangler secret put API_ORIGIN)
terraform -chdir=infra/gcp/api output -raw worker_credentials | (cd frontend && pnpm exec wrangler secret put WORKER_CREDENTIALS)
```
