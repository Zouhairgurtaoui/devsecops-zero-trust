# SonarQube

SonarQube runs locally with PostgreSQL using Docker Compose.

## Versions

- SonarQube Community Build: 26.12.0.136340
- PostgreSQL image tag: 16.16-bookworm
- Both running images are pinned by digest.

## Configuration

- Compose file: `infra/sonarqube/compose.yml`
- Local settings: `infra/sonarqube/.env`
- Dashboard: http://localhost:9000

The `.env` file contains the database password and is excluded from Git.
Docker volumes preserve the database and SonarQube data.

## Start and stop

Run from `infra/sonarqube`:

```bash
docker compose up -d
docker compose stop
```

## Host requirement

Docker's Linux host needs `vm.max_map_count` of at least 524288.
Recheck this after restarting WSL or Docker Desktop.

## Result

The dashboard opened successfully.
Application analysis has not been configured yet.

![SonarQube dashboard](images/04-sonarqube-dashboard.png)

## Temporary public access

Cloudflare Quick Tunnel exposes SonarQube through a temporary HTTPS URL.
The URL changes when the tunnel is recreated.

The `url-sync` service checks the tunnel every 15 seconds and updates
SonarQube's server base URL when needed.

Its administrator token is mounted as a Compose secret from
`infra/sonarqube/.secrets/sonar-admin-token`. This directory is excluded
from Git.

## Validation

Restarting `cloudflared` generated a different URL.
The helper detected it and updated SonarQube automatically.

![Automatic URL update](images/06-sonarqube-url-sync.png)