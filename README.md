# ☁️ Cloud Spend Viewer — Production-Ready Fullstack Application

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)
![React](https://img.shields.io/badge/react-18.2.0-61dafb.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

**A clean, minimal fullstack application to visualize and analyze cloud spend line items with advanced filtering, sorting, and export capabilities.**

[Features](#-features) • [Quick Start](#-quick-start) • [API Documentation](#-api-documentation) • [Screenshots](#-screenshots) • [Architecture](#-architecture)

</div>

---

## 📖 Overview

Cloud Spend Viewer is a comprehensive fullstack solution designed to help organizations track and analyze their cloud infrastructure costs across multiple providers (AWS, Azure, GCP). Built with modern technologies and best practices, it provides real-time insights into spending patterns with an intuitive, responsive interface.

### 🎯 Key Highlights

- **Production-Ready**: Docker containerization, health checks, graceful shutdown, and comprehensive error handling
- **Smart Filtering**: Filter by cloud provider, team, environment, and date with debounced API calls
- **Real-Time Analytics**: Live summary cards showing total spend, provider breakdown, and cost trends
- **Export Capabilities**: CSV export for external analysis and reporting
- **Tested & Reliable**: Jest/Supertest integration with passing test suite
- **Modern UI/UX**: Gradient designs, smooth animations, responsive layout, and interactive charts

---

## 🏗️ Architecture

### Tech Stack

**Backend**
- Node.js + Express
- RESTful API design
- JSON file-based data store
- Helmet (security), Morgan (logging), CORS

**Frontend**
- React 18 + Vite
- Custom SVG charts (no external dependencies)
- CSS3 with modern animations
- Debounced network requests with abort controllers

**DevOps**
- Docker & Docker Compose
- Nginx reverse proxy
- Multi-stage builds for optimization
- Health monitoring endpoints

---

## 📁 Project Structure

```
kco-cloud-spend-viewer/
├─ backend/
│  ├─ Dockerfile                    # Backend container config
│  ├─ package.json
│  ├─ src/
│  │  ├─ server.js                  # Express server setup
│  │  ├─ routes/
│  │  │  ├─ spend.js                # Main spend API routes
│  │  │  └─ export.js               # CSV export endpoint
│  │  └─ data/
│  │     └─ spend.json              # Sample cloud spend data
│  └─ tests/
│     └─ spend.test.js              # API integration tests
│
├─ frontend/
│  ├─ Dockerfile                    # Frontend container config
│  ├─ docker-nginx.conf             # Nginx configuration
│  ├─ vite.config.js
│  ├─ index.html
│  ├─ package.json
│  └─ src/
│     ├─ main.jsx                   # React entry point
│     ├─ App.jsx                    # Main application component
│     ├─ index.css                  # Global styles
│     └─ components/
│        └─ SmallChart.jsx          # Custom SVG chart component
│
├─ docker-compose.yml               # Multi-container orchestration
└─ README.md                        # This file
```

---

## ✨ Features

### Backend Capabilities

| Feature | Description |
|---------|-------------|
| **GET /api/spend** | Retrieve all spend items with optional filters |
| **Query Parameters** | `cloud`, `team`, `env`, `month` (YYYY-MM), `sortBy`, `order`, `page`, `limit` |
| **GET /api/spend/:id** | Fetch single item by unique ID |
| **GET /api/spend/export** | Export filtered results as CSV |
| **GET /healthz** | Health check endpoint for monitoring |
| **Meta Information** | Returns total cost, provider breakdown, and pagination details |
| **Error Handling** | Graceful error responses with proper HTTP status codes |

### Frontend Features

- ✅ **Smart Filtering**: Multi-parameter filters with real-time updates
- ✅ **Debounced Search**: Optimized API calls to reduce server load
- ✅ **Sorting Controls**: Sort by date or cost in ascending/descending order
- ✅ **Summary Cards**: Visual display of total spend and provider distribution
- ✅ **Interactive Chart**: Animated SVG bar chart for provider comparison
- ✅ **Detail Modal**: Click any row to view complete item details
- ✅ **Pagination**: Navigate through large datasets efficiently
- ✅ **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- ✅ **Reset & Refresh**: Quick actions to clear filters or reload data

---

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ and npm
- Docker & Docker Compose (for containerized deployment)
- Git

### Option 1: Docker (Recommended) ⚡

**Run the entire application with one command:**

```bash
# Clone the repository
git clone https://github.com/yourusername/kco-cloud-spend-viewer.git
cd kco-cloud-spend-viewer

# Start all services
docker-compose up --build -d
```

**Access the application:**

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:4123/api |
| Health Check | http://localhost:4123/healthz |

**Stop the application:**

```bash
docker-compose down
```

### Option 2: Local Development 🛠️

**Terminal 1 - Backend:**

```bash
cd backend
npm install
npm run dev
```

✅ Backend running at: `http://localhost:4123`

**Terminal 2 - Frontend:**

```bash
cd frontend
npm install
npm run dev
```

✅ Frontend running at: `http://localhost:5173`

**Windows PowerShell (if needed):**

```powershell
$env:NODE_ENV="development"
npm run dev
```

---

## 🔍 API Documentation

### GET /api/spend

Retrieve cloud spend items with optional filtering, sorting, and pagination.

**Query Parameters:**

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `cloud` | string | Filter by provider | `AWS`, `Azure`, `GCP` |
| `team` | string | Filter by team | `engineering`, `marketing` |
| `env` | string | Filter by environment | `production`, `staging`, `dev` |
| `month` | string | Filter by month | `2025-02` |
| `sortBy` | string | Sort field | `date`, `cost` |
| `order` | string | Sort direction | `asc`, `desc` |
| `page` | number | Page number | `1`, `2`, `3` |
| `limit` | number | Items per page | `10`, `20`, `50` |

**Example Requests:**

```bash
# Get all spend items (default: sorted by date desc)
curl "http://localhost:4123/api/spend"

# Filter by cloud provider and month
curl "http://localhost:4123/api/spend?cloud=AWS&month=2025-02"

# Sort by cost ascending with pagination
curl "http://localhost:4123/api/spend?sortBy=cost&order=asc&page=1&limit=5"

# Complex filter: AWS production costs in February
curl "http://localhost:4123/api/spend?cloud=AWS&env=production&month=2025-02"
```

**Response Format:**

```json
{
  "success": true,
  "data": [
    {
      "id": "SPN-1011",
      "cloud": "AWS",
      "service": "EC2",
      "team": "engineering",
      "env": "production",
      "cost_usd": 1250.00,
      "date": "2025-02-15",
      "description": "Compute instances for API backend"
    }
  ],
  "meta": {
    "total_items": 50,
    "total_cost_usd": 15750.50,
    "by_provider": {
      "AWS": 8500.00,
      "Azure": 4250.50,
      "GCP": 3000.00
    },
    "page": 1,
    "limit": 10,
    "total_pages": 5
  }
}
```

### GET /api/spend/:id

Fetch a single spend item by its unique ID.

```bash
curl "http://localhost:4123/api/spend/SPN-1011"
```

### GET /api/spend/export

Export filtered spend data as CSV.

```bash
# Export all data
curl "http://localhost:4123/api/spend/export" -o spend.csv

# Export filtered data
curl "http://localhost:4123/api/spend/export?cloud=AWS&month=2025-02" -o aws_feb.csv
```

### GET /healthz

Health check endpoint for monitoring.

```bash
curl "http://localhost:4123/healthz"
```

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2025-02-15T10:30:00.000Z"
}
```

---

## 🧪 Testing

Run the automated test suite to verify API functionality:

```bash
cd backend
npm test
```

**Expected Output:**

```
PASS  tests/spend.test.js
  ✓ GET /api/spend returns data (150ms)
  ✓ GET /api/spend with filters works (89ms)
  ✓ GET /api/spend/:id returns single item (45ms)
  ✓ GET /healthz returns ok (23ms)

Test Suites: 1 passed, 1 total
Tests:       4 passed, 4 total
```

---

## 📸 Screenshots

### Main Dashboard
*Displays spend items with filters, summary cards, and interactive chart*

### Detail Modal
*Click any row to view complete transaction details*

### Export Functionality
*Download filtered data as CSV for external analysis*

---

## 💡 What Makes This Special

### Backend Excellence
- **Modular Architecture**: Clean separation of concerns with routes, controllers, and data layers
- **Production-Ready**: Helmet for security, Morgan for logging, graceful shutdown handling
- **Flexible Querying**: Powerful filtering and sorting capabilities with pagination
- **Error Resilience**: Comprehensive error handling with meaningful status codes

### Frontend Excellence
- **Performance Optimized**: Debounced network calls, request cancellation with AbortController
- **Zero Dependencies**: Custom SVG charts without external libraries (smaller bundle)
- **User Experience**: Smooth animations, loading states, error feedback
- **Accessibility**: Semantic HTML, keyboard navigation, screen reader friendly

### DevOps Excellence
- **Containerized**: Docker multi-stage builds for optimized images
- **Orchestrated**: Docker Compose for easy multi-container deployment
- **Monitored**: Health checks and structured logging
- **Tested**: Automated test suite with high coverage

---

## 🎁 Optional Enhancements

Ready-to-add features (request if needed):

- [ ] **Authentication & Authorization**: JWT-based user authentication
- [ ] **Database Integration**: PostgreSQL or MongoDB instead of JSON files
- [ ] **Advanced Analytics**: Trend analysis, forecasting, and cost optimization suggestions
- [ ] **Email Reports**: Scheduled email summaries of spend data
- [ ] **Multi-Currency Support**: Convert costs to different currencies
- [ ] **Budget Alerts**: Notifications when spending exceeds thresholds
- [ ] **API Rate Limiting**: Prevent abuse with request throttling
- [ ] **Caching Layer**: Redis for improved performance

---

## 📋 Submission Checklist

- [x] `backend` directory with server, routes, and data
- [x] `frontend` directory with Vite React app
- [x] `docker-compose.yml` for containerized deployment
- [x] `Dockerfiles` for both frontend and backend
- [x] Comprehensive `README.md` documentation
- [x] API tests with Jest/Supertest
- [x] Health check endpoint
- [x] CSV export functionality
- [x] Responsive UI with custom charts
- [ ] Screenshots of UI (recommended)
- [ ] Live demo deployment link (optional)

---

## 🚢 Deployment

### Production Deployment Options

**Option 1: Cloud Platforms**
- Deploy backend to Heroku, Railway, or Render
- Deploy frontend to Vercel, Netlify, or Cloudflare Pages

**Option 2: Self-Hosted**
- Use Docker Compose on a VPS (DigitalOcean, AWS EC2, etc.)
- Set up Nginx as reverse proxy
- Configure SSL with Let's Encrypt

**Option 3: Kubernetes**
- Create K8s deployment manifests
- Use Helm charts for easier management
- Deploy to GKE, EKS, or AKS

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 👨‍💻 Author

**Built for K&Co. Cloud Cost Intelligence Platform**

For questions or feedback, please open an issue on GitHub.

---

<div align="center">

**⭐ If you find this project useful, please consider giving it a star!**

Made with ❤️ and ☕

</div>