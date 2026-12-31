# Infrastructure Guide

Terraform, except for the dashboards in `grafana/`. See [README.md](README.md) for the architecture, the stacks and how to apply them.

Follow Google's [best practices for general style and structure](https://docs.cloud.google.com/docs/terraform/best-practices/general-style-structure), for every provider. Where this guide differs, this guide wins.

## Grafana

`grafana/cloud/` is the module of the Grafana Cloud stack. The rest of `grafana/` is what `compose.yaml` loads into the local Grafana.

- `dashboards/`: one JSON file per dashboard. Changes made in the UI cannot be saved there, so export the JSON over the file.
- `provisioning/`: how Grafana finds them.
- Pick the data source with a variable, so that a dashboard can be imported into another Grafana.

## Layout

```
infra/
  <provider>/          cloudflare/, gcp/, neon/
    .env               Credentials of the provider, and secrets its modules take as variables. Not committed.
    <context>/         One root module with its own state, such as web/, api/ or database/
      terraform.tf
      main.tf
      variables.tf
      outputs.tf
      vars/default.tfvars
      files/           Only if needed
      templates/       Only if needed
```

- `<provider>` is the service that hosts the resources. `<context>` is the role they play in the app, not a product name.
- There are no environment directories such as `live/`, because there is one environment.
- A context may use another provider for what it cannot do without, but do not create the same kind of resource in two places.

## Files of a module

| File | Holds |
|---|---|
| `terraform.tf` | The `terraform` block: `required_version`, `required_providers` and the backend |
| `main.tf` | `provider` blocks, data sources and resources |
| `variables.tf` | Every variable, each with a `type` and a `description` |
| `outputs.tf` | Every output, each with a `description`. Mark secrets `sensitive`. |
| `vars/default.tfvars` | Values of this environment. Never secrets. |

Create only the files you need.

There is no `terraform.tfvars`. Terraform does not load `vars/` by itself, so pass `-var-file=vars/default.tfvars`.

### Splitting `main.tf`

When `main.tf` grows long, move resources that serve one purpose to `main_<purpose>.tf`, such as `main_iam.tf`. Do not make a file per resource. Keep `provider` blocks in `main.tf`.

This replaces the guide's names such as `network.tf`, so that the files holding resources are listed together.

### `files/` and `templates/`

- `files/`: static files, used as they are. Terraform reads but does not run them. Load them with `file()`.
- `templates/`: dynamic files, whose content depends on values Terraform passes in. Load them with `templatefile()` and name them `*.tftpl`.

## CI/CD

The workflows `.github/workflows/infra_ci.yml` and `infra_cd.yml` plan and apply the modules. See [README.md](README.md#cicd).

- Merging to `main` applies to production.
- `gcp/cicd` holds the rights of the pipeline, so it is applied by hand and never by a workflow.
- When a module needs a new permission, add it to `gcp/cicd` and have it applied before merging.
- Add a new module to the plan matrix and to the apply steps in the order of [README.md](README.md#stacks).
- `.terraform-version` is the Terraform version of the workflows. Lock files need hashes for `linux_amd64` and `darwin_arm64`: `terraform providers lock -platform=linux_amd64 -platform=darwin_arm64`.

## Writing a module

- `backend "gcs"` uses the bucket `lean-canvas-terraform-state` and `<context>` as its `prefix`. `web` still uses `frontend`, which needs a state migration to change.
- Read another stack through `terraform_remote_state`, and only its outputs. Update the apply order in [README.md](README.md#stacks).
- Credentials and secrets come from environment variables, which `.envrc` in the repository root loads from `infra/<provider>/.env`.
- Label every resource with `app`, `managed_by` and `purpose`, where `purpose` is `<context>`. Google resources get them from `default_labels` of the provider. Cloudflare has no default, so set `tags` on each resource as `key=value`. The Neon provider has neither.
- Name a resource `main` when it is the only one of its type in the module. Otherwise name it after its role. Use underscores, and do not repeat the type.
- Give no default to a variable whose value depends on the environment.
- Set `prevent_destroy` on resources that hold data.
- Take container images as variables, not literals.
- Write no magic numbers in resources. Declare each in `locals` of `main.tf` and say why above it:

  ```hcl
  # Q: Why 2
  # A: It bounds the cost and the database connections when requests flood in.
  max_instances = 2
  ```
- A module has no `README.md` of its own. [README.md](README.md) documents all of them.

## Check

Run before handing over a change. `validate` needs `terraform init` first.

```sh
terraform fmt -check -recursive infra
terraform -chdir=infra/<provider>/<context> validate
```
