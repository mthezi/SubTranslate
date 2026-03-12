# Subtitle Translator Backend

FastAPI backend for the Subtitle Translator application.

## Setup

1. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Copy environment file:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Run the server:
```bash
python -m app.main
```

Or using uvicorn:
```bash
uvicorn app.main:app --reload
```

## API Documentation

Once the server is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py          # FastAPI application entry point
│   ├── config.py        # Configuration management
│   ├── database.py      # Database setup and session management
│   ├── models/          # SQLAlchemy database models
│   ├── schemas/         # Pydantic schemas for request/response
│   ├── api/             # API route handlers
│   ├── services/        # Business logic services
│   ├── workers/         # Celery background workers
│   └── utils/           # Utility functions
├── alembic/             # Database migration scripts
├── requirements.txt     # Python dependencies
└── .env.example         # Environment variables template
```
