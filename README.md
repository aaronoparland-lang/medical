# MedTrack Hub

> A comprehensive medical education and tracking platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/Python-3.11+-blue.svg)](https://python.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://docker.com/)

## Quick Start

### Using Docker (Recommended)

```bash
# Clone the repository
git clone https://github.com/Pkowech/medtrackhub.git
cd medtrackhub

# Copy environment template
cp env.template .env

# Start all services
docker-compose up -d

# Check service health
pwsh scripts/health-check.ps1
```

### Manual Setup

```bash
# Install dependencies
pnpm install

# Start development environment
pnpm run dev
```

## 🚀 Features

### 🔐 Authentication & Security
- **JWT Authentication** with refresh tokens and secure session management
- **Role-based Access Control** (Student, Instructor, Admin, Attending Physician)
- **Two-Factor Authentication** with TOTP support using Speakeasy
- **Password Security** with Argon2 hashing
- **Security Monitoring** with audit logging and threat detection

### 📚 Learning Management
- **Course Management** with hierarchical categories and enrollment tracking
- **Learning Paths** with milestone-based progression
- **Learning Goals** with SMART objectives and progress tracking
- **Study Materials** with AWS S3 file upload support
- **Interactive Quizzes** with multiple question types and instant feedback
- **Progress Analytics** with detailed performance insights

### 🏥 Clinical Education
- **Clinical Case Studies** with complexity levels and specialty focus
- **Patient Simulation** scenarios with diagnostic workflows
- **Medical Knowledge Base** with evidence-based content
- **Specialty-specific Learning** paths for different medical fields
- **Assessment Tools** for clinical competency evaluation

### 🤖 AI-Powered Features
- **AI Tutoring** with Claude integration for personalized assistance
- **Smart Recommendations** based on learning patterns and performance
- **Performance Prediction** using advanced analytics algorithms
- **Adaptive Learning Paths** with dynamic content adjustment
- **Automated Study Plans** generated based on individual needs
- **Content Suggestions** powered by machine learning

### 📊 Analytics & Insights
- **Learning Pattern Analysis** with Python-based ML algorithms
- **Performance Metrics** with real-time progress tracking
- **Study Habit Insights** and personalized recommendations
- **Predictive Analytics** for learning outcome optimization
- **Comprehensive Reporting** with exportable dashboards
- **Collaborative Analytics** for peer comparison and group insights

### 🔔 Communication & Collaboration
- **Real-time Notifications** system with customizable preferences
- **User Feedback** and rating system for continuous improvement
- **Discussion Forums** and chat functionality
- **Collaborative Study Groups** with shared resources
- **Peer Learning** features and mentorship programs

## 📁 Project Structure

```
medical/
├── 📁 frontend/                 # Next.js 13+ App Router Frontend
│   ├── 📁 src/
│   │   ├── 📁 app/             # App Router pages
│   │   ├── 📁 components/      # Reusable UI components
│   │   ├── 📁 lib/            # Utilities and configurations
│   │   └── 📁 types/          # TypeScript type definitions
│   ├── 📄 Dockerfile          # Production Docker image
│   ├── 📄 Dockerfile.dev      # Development Docker image
│   └── 📄 package.json
│
├── 📁 backend/                  # NestJS Backend API
│   ├── 📁 src/
│   │   ├── 📁 auth/           # Authentication module
│   │   ├── 📁 users/          # User management
│   │   ├── 📁 database/       # Database configuration
│   │   ├── 📁 common/         # Shared utilities
│   │   └── 📁 config/         # Application configuration
│   ├── 📁 python_analytics/   # Python Analytics Service
│   │   ├── 📁 analytics/      # Core analytics modules
│   │   ├── 📁 auth/           # JWT authentication
│   │   ├── 📄 Dockerfile      # Production Docker image
│   │   └── 📄 requirements.txt
│   ├── 📄 Dockerfile          # Production Docker image
│   └── 📄 package.json
│
├── 📁 docs/                     # Documentation
├── 📁 scripts/                  # Development and deployment scripts
├── 📄 docker-compose.yml       # Production Docker Compose
├── 📄 docker-compose.dev.yml   # Development Docker Compose
├── 📄 .env.example             # Environment template
└── 📄 README.md                # This file
```

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 13+ with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **State Management**: Zustand
- **Authentication**: NextAuth.js

### Backend
- **Framework**: NestJS
- **Language**: TypeScript
- **Database**: PostgreSQL with TypeORM
- **Cache**: Redis
- **Authentication**: JWT with Passport
- **Documentation**: Swagger/OpenAPI

### Analytics
- **Framework**: FastAPI
- **Language**: Python 3.11+
- **ML Libraries**: TensorFlow, scikit-learn
- **Database**: PostgreSQL with SQLAlchemy
- **Authentication**: JWT

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Reverse Proxy**: Nginx (production)
- **Monitoring**: Health checks & logging
- **CI/CD**: GitHub Actions

## 🔧 Development

### Prerequisites

- **Node.js**: 20+ (LTS recommended)
- **Python**: 3.11+
- **Docker**: Latest stable version
- **PostgreSQL**: 15+ (if running locally)
- **Redis**: 7+ (if running locally)

### Environment Setup

1. **Copy environment template**:
   ```bash
   cp .env.example .env
   ```

2. **Configure your environment**:
   ```bash
   # Edit .env with your specific values
   # NEVER commit .env files to version control
   ```

3. **Generate secure secrets**:
   ```bash
   # Generate JWT secrets (32+ characters recommended)
   openssl rand -base64 32
   ```

### Development Commands

```bash
# Start all services in development mode
npm run dev:all

# Start individual services
npm run dev:frontend
npm run dev:backend
npm run dev:analytics

# Run tests
npm run test:all

# Build for production
pnpm run build

# Health check all services
# On Windows:
powershell -ExecutionPolicy Bypass -File scripts/health-check.ps1
# On Unix/Linux:
./scripts/health-check.sh
```

## 🐳 Docker Development

### Development Environment

```bash
# Start development environment with hot reloading
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Stop development environment
docker-compose -f docker-compose.dev.yml down
```

### Production Environment

```bash
# Build and start production environment
docker-compose up -d --build

# Scale services
docker-compose up -d --scale backend=3

# Monitor services
docker-compose ps
docker-compose logs -f
```

## 🔒 Security

- **Environment Variables**: Never commit `.env` files
- **Secrets Management**: Use secure secret generation
- **Authentication**: JWT with refresh tokens
- **Authorization**: Role-based access control
- **Database**: Parameterized queries to prevent SQL injection
- **CORS**: Configured for specific origins
- **Headers**: Security headers implemented
- **Docker**: Non-root users in containers

## 📊 Monitoring & Health Checks

### Health Check Endpoints

- **Frontend**: `GET /api/health`
- **Backend**: `GET /api/health`
- **Analytics**: `GET /health`

### Monitoring Commands

```bash
# Check all services
# On Windows:
powershell -ExecutionPolicy Bypass -File scripts/health-check.ps1
# On Unix/Linux:
./scripts/health-check.sh

# Individual service checks
# Frontend health check
cd frontend && pnpm run health-check
# Backend health check  
cd backend && pnpm run health-check
# Analytics health check
cd backend/python_analytics && python -m uvicorn main:app --host 0.0.0.0 --port 5000 --reload
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
pnpm run test

# Frontend tests
cd frontend && pnpm test

# Backend tests
cd backend && pnpm run test:all

# Analytics tests
cd backend/python_analytics && python -m pytest
```

### Test Coverage

```bash
# Generate coverage reports
pnpm run test:coverage
```

## 📚 API Documentation

### Interactive Documentation
- **Backend API**: `http://localhost:3002/api/docs` (Swagger UI)
- **Analytics API**: `http://localhost:5000/docs` (FastAPI docs)
- **API JSON**: `http://localhost:3002/api/docs-json` (OpenAPI spec)

### Documentation Files
- **[API Documentation](backend/API_DOCUMENTATION.md)** - Comprehensive API reference
- **[Environment Configuration](docs/ENVIRONMENT_CONFIGURATION.md)** - Environment setup guide
- **[Deployment Guide](docs/DEPLOYMENT.md)** - Production deployment instructions
- **[Docker Setup](docs/DOCKER_SETUP.md)** - Docker configuration guide
- **[Contributing Guidelines](docs/CONTRIBUTING.md)** - Development guidelines
- **[Relevant Files List](RELEVANT_FILES_LIST.md)** - Complete file structure overview

### API Features
- **RESTful Design** with consistent response formats
- **JWT Authentication** with role-based access control
- **Rate Limiting** and request throttling
- **Input Validation** with detailed error messages
- **Comprehensive Error Handling** with proper HTTP status codes
- **Pagination Support** for list endpoints
- **File Upload** capabilities with AWS S3 integration
- **Real-time Features** with WebSocket support
- **Health Monitoring** with detailed system status

## 🚀 Deployment

### Production Deployment

1. **Set up environment**:
   ```bash
   cp .env.example .env.production
   # Configure production values
   ```

2. **Deploy with Docker**:
   ```bash
   docker-compose -f docker-compose.yml up -d --build
   ```

3. **Verify deployment**:
   ```bash
   ./scripts/health-check.sh
   ```

### Environment-Specific Configurations

- **Development**: `docker-compose.dev.yml`
- **Production**: `docker-compose.yml`
- **CI/CD**: `.github/workflows/`

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Follow coding standards**: Run linting and tests
4. **Commit changes**: Use conventional commit messages
5. **Push to branch**: `git push origin feature/amazing-feature`
6. **Open a Pull Request**

### Development Guidelines

- Follow TypeScript/Python best practices
- Write tests for new features
- Update documentation
- Use conventional commit messages
- Ensure Docker builds pass

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check the `docs/` directory
- **Issues**: Create a GitHub issue
- **Discussions**: Use GitHub Discussions

## 🔗 Related Documentation

- [Frontend Documentation](frontend/README.md)
- [Backend Documentation](backend/README.md)
- [Analytics Documentation](backend/python_analytics/README.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Contributing Guide](docs/CONTRIBUTING.md)