# Sentiment Analysis Microservices - EC2 Docker Compose Deployment

This corrected bundle deploys three services on a single Ubuntu EC2 instance using Docker Compose:

- **frontend**: React built into static files and served by Nginx (public port 80)
- **backend1**: Spring Boot Java API (container port 8080, internal only)
- **backend2**: Flask/TextBlob sentiment API (container port 5000, internal only)

Only port 80 is published on the EC2 host. Docker Compose creates a private bridge network and uses service DNS names.

## Architecture / request flow

Browser -> EC2:80 -> frontend Nginx -> `/api/sentiment` proxy -> `backend1:8080/sentiment` -> `backend2:5000/analyse/sentiment` -> response

## Prerequisites

- Ubuntu 22.04/24.04 EC2, suggested 2 vCPU / 4 GB RAM for comfortable builds
- EC2 security group inbound: SSH (22) restricted to your IP, HTTP (80) from the Internet. Do not open 5000 or 8080.
- Docker Engine and Docker Compose plugin
- ZIP upload to EC2 and unzip

## Install Docker on Ubuntu (if not already installed)

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2 unzip
sudo systemctl enable --now docker
sudo usermod -aG docker ubuntu
```
Log out and reconnect for the Docker group membership to take effect. Verify:

```bash
docker version
docker compose version
```

## Upload from Windows PowerShell

Run from the folder containing your key and ZIP:

```powershell
scp -i .\your-key.pem .\microserviceapp-main-corrected.zip ubuntu@EC2_PUBLIC_IP:/home/ubuntu/
```

## Extract and deploy

```bash
cd /home/ubuntu
unzip microserviceapp-main-corrected.zip
cd microserviceapp-main
# Build the three images
 docker compose build
# Start in detached mode
 docker compose up -d
# Check status
 docker compose ps
```

The first build requires internet access to fetch base images and dependencies and can take several minutes. Python TextBlob corpus is downloaded during image build.


## Open the app

Browse to `http://EC2_PUBLIC_IP/`. Enter a sentence and select **Analyze sentiment**. Example: `I love learning Docker and AWS!`

## Useful operations

```bash
docker compose ps
docker compose logs -f
docker compose logs backend2
docker compose logs backend1
docker compose logs frontend
docker compose exec backend2 python -c "import requests; print('Python service container is running')"
docker compose restart
docker compose up -d --build
docker compose down
```

## Smoke test APIs

Python health endpoint from inside its container:

```bash
docker compose exec backend2 python -c "import urllib.request; print(urllib.request.urlopen('http://127.0.0.1:5000/health').read().decode())"
```
Java POST endpoint from EC2 host (backend is not published; use Nginx proxy path):

```bash
curl -X POST http://localhost/api/sentiment -H 'Content-Type: application/json' -d '{"sentence":"I love Docker"}'
```
The expected response contains `sentence` and a numeric `polarity` between -1 and 1. Java's `/testHealth` is a lightweight route and may return an empty body; it is not a formal readiness check. Compose health checks cover Python and frontend.

## Troubleshooting

- **Browser shows page but API fails**: `docker compose logs -f backend1 backend2`; ensure the Java backend argument is `--sa.logic.api.url=http://backend2:5000`.
- **Frontend API error**: Verify frontend Nginx proxy config and `fetch('/api/sentiment')`; inspect `docker compose logs frontend`.
- **Port 80 already in use**: `sudo ss -lntp | grep ':80'`; stop existing web service or change host mapping.
- **Build fails / out of memory**: use a 2-vCPU / 4-GB instance, check `free -h`, retry build after resolving error. No Docker build was executed while preparing this ZIP; the EC2 first build is the verification step.
- **Restart / rebuild**: `docker compose up -d --build`.

## Notes

The frontend has been simplified to remove the old Material-UI v0 dependency and replaced with a modern React UI. The original sentiment-analysis API contract is retained. Java Spring Boot dependencies remain from the original project, so this is a learning/demo deployment rather than a production security baseline. Before production, update Spring Boot and dependency versions, add HTTPS, auth/rate limiting, logs/monitoring, and a non-root runtime.
