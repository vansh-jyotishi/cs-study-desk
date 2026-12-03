#!/usr/bin/env bash
# Pull the latest code and rebuild/restart the site. Run it on the server from the project folder:
#   bash deploy/aws/update.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
git pull
docker compose -f docker-compose.yml -f deploy/aws/docker-compose.aws.yml up -d --build
docker image prune -f
docker compose ps
