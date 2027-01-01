# Infrastructure

```
Browser -> Cloudflare Workers -> Cloud Run -> Neon
           Next.js              Go API       PostgreSQL
```

The API sends mail through Resend, from `lean-canvas.jp`.

Cloud Run requires an ID token, so users reach the API only through the Worker. The Worker is served only at `lean-canvas.jp`, behind the WAF of its zone; `workers.dev` is disabled because the WAF does not cover it.

## Stacks

Apply in this order. Merging to `main` [applies](#cicd) all but `gcp/cicd`.

| Stack | Manages |
|---|---|
| [neon/database](neon/database) | Neon project |
| [grafana/cloud](grafana/cloud) | Grafana Cloud stack |
| [cloudflare/web](cloudflare/web) | Worker, custom domain, WAF rules, Turnstile widget, DNS records for mail |
| [gcp/api](gcp/api) | Cloud Run, Artifact Registry, Secret Manager, service accounts, alert policies |
| [gcp/cicd](gcp/cicd) | Identities of GitHub Actions. Applied by hand only. |

## Setup

Run every command in this file in the repository root.

1. Create a private, versioned GCS bucket `lean-canvas-terraform-state`. The state holds secrets.
2. Replace every `CHANGE_ME` in the `vars/default.tfvars` files. [Set up mail](#set-up-mail) says where the one of Resend comes from.
3. Add the domain to Cloudflare, and give the Cloudflare API token these permissions: Workers Scripts Edit for the account, and Zone Read, Workers Routes Edit, DNS Edit, Zone WAF Edit and Zone Settings Edit for the zone. It also needs Turnstile Edit for the account.
4. Copy `.env.example` to `.env` in `neon/`, `cloudflare/`, `grafana/` and `gcp/`, fill them in and run `direnv allow`.
5. Run `gcloud auth application-default login`.
6. In the Grafana Cloud portal, create an access policy token with `stacks:read`, `stacks:write`, `stacks:delete`, `accesspolicies:read`, `accesspolicies:write` and `accesspolicies:delete` for `grafana/.env`. Set `region_slug` to one of the slugs of `curl -H "Authorization: Bearer $GRAFANA_CLOUD_ACCESS_POLICY_TOKEN" https://grafana.com/api/stack-regions`.

An organization on the free plan has room for one stack, and signing up may have created it already. Import it instead of creating another, with `stack_slug` set to its slug:

```sh
terraform -chdir=infra/grafana/cloud import -var-file=vars/default.tfvars grafana_cloud_stack.main <slug>
```

## Set up mail

1. Create a [Resend](https://resend.com) account.
2. Add the domain `lean-canvas.jp` with the region Tokyo (`ap-northeast-1`), which the target of `rsend` in [main_mail.tf](cloudflare/web/main_mail.tf) is for, and the return path `send`. Do not add the records by hand or with the Cloudflare integration of Resend, since Terraform creates them.
3. Set `resend_dkim_record` to the value of the TXT record `resend._domainkey` that the domain page shows, which starts with `p=`. Check that the other records it asks for match [main_mail.tf](cloudflare/web/main_mail.tf).
4. [Apply](#apply) `cloudflare/web`, or release it, then verify the domain in Resend.
5. Create an API key with the permission "Sending access", limited to `lean-canvas.jp`. Put it in `gcp/.env` and in the [repository secret](#set-up-cicd) `RESEND_API_KEY`.

Keep click tracking of the domain off: it would rewrite the links in the mail, which carry a token.

## Apply

By hand, when CI/CD cannot be used:

```sh
terraform -chdir=infra/<provider>/<context> init
terraform -chdir=infra/<provider>/<context> plan -var-file=vars/default.tfvars
terraform -chdir=infra/<provider>/<context> apply -var-file=vars/default.tfvars
```

## CI/CD

Branch off `develop`, and merge back into it with a pull request. To release, open a pull request from `develop` into `main` and merge it with a merge commit, so that the two branches keep a common history.

A pull request into `develop` or `main` checks the format and validity of the modules and plans `grafana/cloud`, `gcp/api` and `cloudflare/web`, commenting those that have changes or fail. `neon/database` is not planned: Neon has no read-only API key.

Merging into `develop` pushes the image of a changed `backend/`. Merging into `main` runs the workflow "release", without another approval: it migrates Neon, applies the stacks and deploys the web app, in this order, and stops at the first failure.

A plan that deletes or replaces anything stops the release. If that is intended, run the workflow "infra CD" on `main` with `allow_destroy` checked, then "release" again.

### Release the API

1. Merge the change of `backend/` into `develop`. It pushes the image, without releasing it.
2. Merge a pull request into `develop` that sets the printed `image_tag` in [gcp/api/vars/default.tfvars](gcp/api/vars/default.tfvars).
3. Release `develop`.

The pull request of a release fails the check `backend result` when it changes what goes into the image but not `image_tag`. It does not tell whether the tag is of the latest image.

Migrations reach production before the API that needs them, so each must work with the API that is running. Drop or rename only what the released API no longer uses.

### Set up CI/CD

Once, after the other stacks are applied.

1. Apply `gcp/api` by hand, so that its state has the outputs that `gcp/cicd` reads, then apply `gcp/cicd`.
2. In the settings of the repository, create the environments `production` and `build`, and limit their deployment branches to `main` and `develop` respectively.
3. Add the repository variables. `terraform -chdir=infra/gcp/cicd output` prints the values of the first six.

   | Variable | Value |
   |---|---|
   | `GCP_WORKLOAD_IDENTITY_PROVIDER` | `workload_identity_provider` |
   | `GCP_PLAN_SERVICE_ACCOUNT` | `plan_service_account` |
   | `GCP_APPLY_SERVICE_ACCOUNT` | `apply_service_account` |
   | `GCP_BACKEND_SERVICE_ACCOUNT` | `backend_service_account` |
   | `GCP_IMAGE_SERVICE_ACCOUNT` | `image_service_account` |
   | `GCP_IMAGE_REPOSITORY` | `image_repository` |
   | `CLOUDFLARE_ACCOUNT_ID` | `account_id` of [cloudflare/web](cloudflare/web/vars/default.tfvars) |
   | `TURNSTILE_SITE_KEY` | `terraform -chdir=infra/cloudflare/web output -raw turnstile_site_key` |

4. Add the secrets.

   | Secret | Of | Permissions |
   |---|---|---|
   | `NEON_API_KEY` | `production` | A Neon API key |
   | `GRAFANA_CLOUD_ACCESS_POLICY_TOKEN` | Repository, so that pull requests can plan with it | As in [Setup](#setup) |
   | `CLOUDFLARE_API_TOKEN` | Repository, so that pull requests can plan with it. The frontend CD deploys with it too. | As in [Setup](#setup) |
   | `RESEND_API_KEY` | Repository, so that pull requests can plan with it | As in [Set up mail](#set-up-mail) |

5. Create `develop` and make it the default branch.
6. Protect `main` and `develop`, naming both rather than the default branch: forbid deletion and force pushes, and require a pull request and the checks `backend result`, `frontend result` and `infra result`. Do not require `main` to be up to date with its base, which the merge commit of each release would break.

## Deploy the API

By hand, when CI/CD cannot be used, with `GCP_IMAGE_REPOSITORY` set as in [backend/.env.example](../backend/.env.example):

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

The workflow "release" deploys it. By hand:

```sh
(cd frontend && pnpm cf:build && pnpm cf:deploy)
```

## Connect the web app to the API

Once, after both are deployed. **This lets anyone who reaches the site sign up.**

```sh
terraform -chdir=infra/gcp/api output -raw api_origin | (cd frontend && pnpm exec wrangler secret put API_ORIGIN)
terraform -chdir=infra/gcp/api output -raw worker_credentials | (cd frontend && pnpm exec wrangler secret put WORKER_CREDENTIALS)
```
