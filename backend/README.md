# IntelliPatent AI Backend

A clean, modular NestJS backend for patent analysis and AI-driven insights.

## 🏗️ Architecture

```
backend/
├── src/
│   ├── main.ts                 # Application entry point
│   ├── app.module.ts          # Main application module
│   ├── common/                # Shared utilities
│   │   ├── http.service.ts    # HTTP client service
│   │   └── common.module.ts   # Common module
│   └── modules/               # Feature modules
│       ├── auth/              # Authentication
│       ├── users/             # User management
│       ├── patents/           # Patent management
│       ├── ai-gateway/        # AI analysis services
│       ├── reports/           # Report generation
│       └── storage/           # File storage
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Setup

Copy the example environment file:

```bash
cp .env.example .env
```

Update `.env` with your API keys and database credentials:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your-password
DB_DATABASE=intellipatent

# API Keys
OPENAI_API_KEY=sk-your-openai-key
SERPAPI_KEY=your-serpapi-key
LENS_API_KEY=your-lens-api-key

# Storage (choose one)
STORAGE_PROVIDER=gcs  # or 'aws' or 'local'
GOOGLE_CLOUD_PROJECT_ID=your-project-id
GOOGLE_CLOUD_KEY_FILE=path/to/service-account-key.json
```

### 3. Database Setup

Create PostgreSQL database:

```bash
createdb intellipatent
```

The application will automatically create tables on first run.

### 4. Run the Application

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

The API will be available at: `http://localhost:3001`
API Documentation (Swagger): `http://localhost:3001/api`

## 📋 Features

### 🔍 Patent Search
- **Multiple Sources**: SerpAPI, Lens.org, Google BigQuery, USPTO
- **Intelligent Filtering**: Advanced search with filters
- **Search History**: Track and revisit searches

### 🤖 AI Analysis
- **Embeddings Generation**: Vector embeddings for similarity
- **Novelty Analysis**: Compare against prior art
- **Claim Optimization**: AI-powered claim rewriting
- **Patentability Scoring**: Comprehensive assessment

### 📄 File Management
- **Multi-format Support**: PDF, TXT file upload
- **Text Extraction**: Automatic content extraction
- **Cloud Storage**: GCS, AWS S3, or local storage
- **Secure Access**: Signed URLs and access control

### 📊 Reporting
- **Comprehensive Reports**: Detailed patentability analysis
- **Comparison Reports**: Multi-patent comparisons
- **Executive Summaries**: High-level insights
- **Actionable Recommendations**: Next steps and improvements

## 🔧 API Endpoints

### Patents
- `POST /patents/upload` - Upload patent file
- `POST /patents/search` - Search for similar patents
- `POST /patents/compare` - Compare patents
- `POST /patents/analyze` - Analyze patent text
- `GET /patents/history` - Get user history

### AI Gateway
- `POST /ai/generate-embeddings` - Generate vector embeddings
- `POST /ai/novelty-analysis` - Analyze novelty vs prior art
- `POST /ai/rewrite-claims` - AI-powered claim rewriting
- `POST /ai/similarity-score` - Calculate text similarity
- `POST /ai/patentability-score` - Comprehensive scoring

### Reports
- Generated through patents endpoints with detailed analysis

## 🏗️ External Integrations

### 🔍 Search APIs

1. **SerpAPI (Google Patents)**
   ```env
   SERPAPI_KEY=your-key
   ```
   - Comprehensive patent search
   - Real-time Google Patents data

2. **Lens.org Patent API**
   ```env
   LENS_API_KEY=your-key
   LENS_API_URL=https://api.lens.org
   ```
   - Academic patent database
   - Detailed patent metadata

3. **Google BigQuery (Patents Public Data)**
   ```env
   GOOGLE_CLOUD_PROJECT_ID=your-project
   GOOGLE_CLOUD_KEY_FILE=path/to/key.json
   ```
   - Historical patent data
   - Custom SQL queries

4. **USPTO PatentsView API**
   - US Patent and Trademark Office data
   - No API key required

### 🤖 AI Services

1. **OpenAI GPT-4**
   ```env
   OPENAI_API_KEY=sk-your-key
   ```
   - Text analysis and generation
   - Embeddings for similarity

2. **Cohere (Optional)**
   ```env
   COHERE_API_KEY=your-key
   ```
   - Alternative text analysis

### ☁️ Storage

1. **Google Cloud Storage**
   ```env
   STORAGE_PROVIDER=gcs
   GOOGLE_CLOUD_PROJECT_ID=project-id
   GOOGLE_CLOUD_KEY_FILE=key.json
   STORAGE_BUCKET=bucket-name
   ```

2. **AWS S3**
   ```env
   STORAGE_PROVIDER=aws
   AWS_ACCESS_KEY_ID=your-key
   AWS_SECRET_ACCESS_KEY=your-secret
   AWS_REGION=us-east-1
   STORAGE_BUCKET=bucket-name
   ```

3. **Local Storage**
   ```env
   STORAGE_PROVIDER=local
   LOCAL_UPLOAD_DIR=./uploads
   ```

## 📈 Development

### Code Structure
- **Modular Architecture**: Each feature is a separate module
- **Dependency Injection**: Clean separation of concerns
- **Type Safety**: Full TypeScript implementation
- **Error Handling**: Comprehensive error management

### Testing
```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

### Linting and Formatting
```bash
# Lint
npm run lint

# Format code
npm run format
```

## 🔒 Security

- **JWT Authentication**: Secure API access
- **Input Validation**: Data validation pipes
- **CORS Configuration**: Cross-origin request handling
- **Environment Variables**: Secure configuration management

## 🚦 Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `DB_HOST` | PostgreSQL host | Yes | `localhost` |
| `DB_PORT` | PostgreSQL port | No | `5432` |
| `DB_USERNAME` | Database username | Yes | `postgres` |
| `DB_PASSWORD` | Database password | Yes | - |
| `DB_DATABASE` | Database name | Yes | `intellipatent` |
| `JWT_SECRET` | JWT signing secret | Yes | - |
| `OPENAI_API_KEY` | OpenAI API key | Yes | - |
| `SERPAPI_KEY` | SerpAPI key | Recommended | - |
| `LENS_API_KEY` | Lens.org API key | Recommended | - |
| `STORAGE_PROVIDER` | Storage provider | No | `gcs` |
| `PORT` | Application port | No | `3001` |

## 📚 Documentation

- API Documentation: Available at `/api` when running
- Swagger/OpenAPI: Interactive API explorer
- Type Definitions: Full TypeScript support

## 🤝 Contributing

1. Follow the existing code structure
2. Use dependency injection
3. Add appropriate DTOs and validation
4. Include error handling
5. Update documentation

## 📄 License

MIT License - see LICENSE file for details