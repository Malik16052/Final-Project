# Docker Setup for RTXP

Bu layihə Docker istifadə edərək frontend və backend-i birlikdə işə sala bilər.

## Tələblər

- Docker Desktop (Windows/Mac) və ya Docker Engine (Linux)
- Docker Compose

## Production Build

Production üçün bütün servisləri işə salmaq:

```bash
docker-compose up -d
```

Bu komanda:
- SQL Server database yaradacaq
- Backend API-ni build edib işə salacaq (port 5001)
- Frontend-i build edib Nginx ilə serve edəcək (port 80)

## Development Build

Development üçün hot reload ilə işə salmaq:

```bash
docker-compose -f docker-compose.dev.yml up
```

Bu komanda:
- SQL Server database yaradacaq
- Backend-i watch mode-da işə salacaq (kod dəyişiklikləri avtomatik reload)
- Frontend-i Vite dev server ilə işə salacaq (port 5173, hot reload)

## Database Migrations

Backend container-ə daxil olub migration-ları run etmək:

```bash
# Production
docker exec -it rtxp-backend bash
dotnet ef database update --project RTXP.Infrastructure --startup-project RTXP.WebApi

# Development
docker exec -it rtxp-backend-dev bash
dotnet ef database update --project RTXP.Infrastructure --startup-project RTXP.WebApi
```

## Servisləri dayandırmaq

```bash
# Production
docker-compose down

# Development
docker-compose -f docker-compose.dev.yml down

# Volumes ilə birlikdə silmək (database məlumatları silinəcək)
docker-compose down -v
```

## Log-lara baxmaq

```bash
# Bütün servislərin log-ları
docker-compose logs -f

# Yalnız backend log-ları
docker-compose logs -f backend

# Yalnız frontend log-ları
docker-compose logs -f frontend
```

## Environment Variables

### Backend

Backend üçün environment variable-lar `docker-compose.yml` faylında təyin olunub. Dəyişdirmək istəsəniz:

- `ASPNETCORE_ENVIRONMENT`: Development və ya Production
- `ConnectionStrings__RTXP`: Database connection string

### Frontend

Frontend üçün environment variable-lar:

- `VITE_API_BASE_URL`: Backend API URL (default: http://localhost:5001)

## Ports

- **Frontend**: http://localhost (production) və ya http://localhost:5173 (development)
- **Backend API**: http://localhost:5001
- **SQL Server**: localhost:1433

## Database Credentials

Default SQL Server credentials:
- **Username**: sa
- **Password**: YourStrong@Passw0rd

⚠️ **Qeyd**: Production-da mütləq şifrəni dəyişdirin!

## Troubleshooting

### Database bağlantı problemi

Database-in hazır olmasını gözləyin:

```bash
docker-compose logs db
```

### Backend build xətası

Backend-i təmiz build etmək:

```bash
docker-compose build --no-cache backend
```

### Frontend build xətası

Frontend-i təmiz build etmək:

```bash
docker-compose build --no-cache frontend
```

### Port conflict

Əgər port-lar artıq istifadə olunursa, `docker-compose.yml` faylında port-ları dəyişdirin.

