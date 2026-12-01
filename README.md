# Sentiment Analysis Microservices - Docker Compose on EC2

This corrected project bundle includes Dockerfiles and a Compose deployment for one Ubuntu EC2 instance.

See **README-EC2-DOCKER.md** for the step-by-step deployment guide, or the included PDF **EC2-Docker-Deployment-Guide.pdf**.

Services: React/Nginx frontend (public port 80), Spring Boot Java API (internal port 8080), and Flask/TextBlob sentiment API (internal port 5000).
