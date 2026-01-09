# CelenKu Microservices (Docker Compose & Kubernetes Minikube)

CelenKu adalah aplikasi keuangan berbasis microservices yang terdiri dari:
- **auth-service**: registrasi & login (JWT)
- **user-service**: user profile
- **wallet-service**: wallet & transaksi
- **frontend**: React UI
- **database**: PostgreSQL

Project ini mendemonstrasikan:
✅ Docker build  
✅ Docker Compose  
✅ Kubernetes deployment menggunakan Minikube  

---

## 📌 Struktur Folder
celenku/
    services/
        auth-service/
        user-service/
        wallet-service/
    frontend/
    infra/
        compose/
            docker-compose.yml
        k8s/
            postgres.yaml
            auth.yaml
            user.yaml
            wallet.yaml
            frontend.yaml


---

## ✅ Cara Menjalankan (Local tanpa Docker)
### 1. Jalankan PostgreSQL (Docker single container)
```bash
docker run --name celenku-postgres -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=celenku -p 5432:5432 -d postgres:16

## JALANKAN BACKEND SERVICE
- Auth-Service :
    cd services/auth-service
    npm install
    npm start

- User-Service :
    cd services/user-service
    npm install
    npm start

- Wallet-Service
    cd services/wallet-service
    npm install
    npm start

## JALANKAN FRONTEND
    cd frontend
    npm install
    npm start

## CARA MENJALANKAN (DOCKER COMPOSE)
    cd infra/compose
    docker compose up --build

##Akses:

Frontend: http://localhost:8080

Auth: http://localhost:3000

User: http://localhost:3001

Wallet: http://localhost:3002

##Init table (sekali saja):

http://localhost:3000/init

http://localhost:3001/init

http://localhost:3002/init

#CARA MENJALANKAN (KUBERNETES MINIKUBE)
- Start minikube
    minikube start --driver=docker -p celenku

- Gunakan Docker env minikube
    & minikube -p celenku docker-env --shell powershell | Invoke-Expression

- Build image ke Minikube

docker build -t celenku-auth:latest services/auth-service

docker build -t celenku-user:latest services/user-service

docker build -t celenku-wallet:latest services/wallet-service

docker build -t celenku-frontend:latest frontend

## APPLY KUBERNETES MANIFEST
kubectl apply -f infra/k8s/postgres.yaml
kubectl apply -f infra/k8s/auth.yaml
kubectl apply -f infra/k8s/user.yaml
kubectl apply -f infra/k8s/wallet.yaml
kubectl apply -f infra/k8s/frontend.yaml

## CEK STATUS
kubectl get pods
kubectl get svc

#AKSES FRONTEND
minikube -p celenku service frontend --url

#INIT TABLE (SEKALI SAJA)
minikube -p celenku service auth-service --url
minikube -p celenku service user-service --url
minikube -p celenku service wallet-service --url

LALU AKSES : 
<AUTH_URL>/init

<USER_URL>/init

<WALLET_URL>/init

##Endpoint API

Auth-service

GET /health

GET /init

POST /auth/register

POST /auth/login

User-service

GET /health

GET /init

GET /users/me (requires JWT)

Wallet-service

GET /health

GET /init

GET /wallet/balance (requires JWT)

POST /wallet/topup (requires JWT)