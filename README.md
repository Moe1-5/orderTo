# orderTo - Kiosk Ordering System

A full-stack kiosk ordering system for restaurants/cafes where clients can order food with customizations (remove ingredients, add extras), and owners can manage their menu.

## Tech Stack

- **Backend**: FastAPI (Python)
- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL
- **Deployment**: Docker + Docker Compose + Nginx

## Project Structure

```
orderTo/
├── backend/           # FastAPI application
│   ├── app/
│   │   ├── main.py   # App entry point
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── routers/
│   └── Dockerfile
├── frontend/         # React application
│   ├── src/
│   └── Dockerfile
├── nginx/            # Nginx configuration
└── docker-compose.yml
```

## Getting Started (Local Development)

### Prerequisites

- Docker Desktop (Windows/Mac) or Docker Engine (Linux)

### Running the Application

1. Start all services:
```bash
docker-compose up --build
```

2. Access the application:
- Client Kiosk: http://localhost
- Backend API: http://localhost:8000

### Default Ports

- Frontend: 80
- Backend: 8000
- PostgreSQL: 5432

## Deployment on Ubuntu Server

### 1. Install Docker

```bash
sudo apt update
sudo apt install -y docker.io docker-compose
sudo systemctl start docker
sudo systemctl enable docker
```

### 2. Upload Project

```bash
# Create project directory
sudo mkdir -p /opt/orderto
cd /opt/orderto

# Upload all project files
# (Use scp, rsync, or git clone)
```

### 3. Configure Environment (Optional)

Create a `.env` file:
```bash
SECRET_KEY=your-super-secret-key-here-min-64-chars
```

### 4. Run the Application

```bash
docker-compose up -d --build
```

### 5. Check Status

```bash
docker-compose ps
docker-compose logs -f
```

### 6. Access

- Your server IP: http://your-server-ip

## Creating Owner Account

1. Go to `/signup`
2. Enter username and password
3. Select "Owner" role
4. Click Sign Up
5. You will be redirected to `/owner` dashboard

## Features

### Owner Dashboard

- Create/edit/delete categories
- Create/edit/delete menu items
- Add ingredients to menu items (with is_default option)
- Add extras to menu items (with price)
- Set item availability
- Add image URLs for menu items

### Client Kiosk

- Browse menu by categories
- View menu item details
- Remove ingredients (toggle off default ingredients)
- Add extras (with additional cost)
- Add notes/special instructions
- View cart and place order
- 24-hour session persistence

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/signup` | Register new user |

### Owner (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/owner/categories` | List/Create categories |
| PUT/DELETE | `/api/owner/categories/{id}` | Update/Delete category |
| GET/POST | `/api/owner/menu-items` | List/Create menu items |
| PUT/DELETE | `/api/owner/menu-items/{id}` | Update/Delete menu item |
| POST/DELETE | `/api/owner/menu-items/{id}/ingredients` | Add/Remove ingredient |
| POST/DELETE | `/api/owner/menu-items/{id}/extras` | Add/Remove extra |

### Client

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/client/categories` | List categories with items |
| GET | `/api/client/menu-items/{id}` | Get item details |
| POST | `/api/client/orders` | Place order |
| GET | `/api/client/orders/{id}` | Get order status |

## Stopping the Application

```bash
# Stop services
docker-compose down

# Stop and remove volumes (deletes database)
docker-compose down -v
```

## Troubleshooting

### Check logs

```bash
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Restart services

```bash
docker-compose restart
```

### Rebuild after changes

```bash
docker-compose up -d --build
```
