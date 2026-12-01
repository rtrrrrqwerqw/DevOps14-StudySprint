#!/usr/bin/env bash
set -euo pipefail
if [[ $# -ne 3 ]]; then
  echo "Usage: $0 <public-docker-image:tag> <ec2-ip> <private-key-file>" >&2
  exit 2
fi
IMAGE="$1"
HOST="$2"
KEY="$3"
mkdir -p "$HOME/.ssh"
chmod 700 "$HOME/.ssh"
SSH=(ssh -i "$KEY" -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=8 -o ServerAliveInterval=15 ec2-user@"$HOST")
ready=0
for n in $(seq 1 36); do
  if "${SSH[@]}" 'sudo systemctl is-active --quiet docker'; then ready=1; break; fi
  sleep 10
done
if [[ "$ready" != "1" ]]; then echo "EC2/Docker not ready" >&2; exit 1; fi
"${SSH[@]}" "IMAGE='${IMAGE}' bash -se" <<'REMOTE'
  set -euo pipefail
  sudo docker pull "$IMAGE"
  sudo docker rm -f studysprint 2>/dev/null || true
  sudo docker run -d --restart unless-stopped --name studysprint --publish 8080:8080 --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges -e NODE_ENV=production -e PORT=8080 "$IMAGE"
  sudo docker image prune -f >/dev/null
REMOTE
for n in $(seq 1 24); do
  if curl --fail --silent --show-error --max-time 6 "http://${HOST}:8080/api/health"; then exit 0; fi
  sleep 5
done
echo "Application healthcheck failed" >&2
exit 1
