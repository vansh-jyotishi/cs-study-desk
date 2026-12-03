#!/usr/bin/env bash
# One-time setup for a fresh Ubuntu 24.04 EC2 server.
# Installs Docker and Docker Compose and adds 2 GB of swap so the Maven build
# doesn't run out of memory on a 2 GB machine.
# Run it on the server:  bash deploy/aws/setup-server.sh
set -euo pipefail

echo "==> Installing Docker"
sudo apt-get update -y
sudo apt-get install -y docker.io docker-compose-v2 git
sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"

if ! swapon --show | grep -q /swapfile; then
  echo "==> Adding 2 GB swap"
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
fi

echo
echo "Done. Log out and back in (type 'exit', then reconnect) so you can run docker without sudo."
