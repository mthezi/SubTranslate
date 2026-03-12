"""FastAPI application entry point."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pathlib import Path

from app.config import settings
from app.database import init_db
from app.api import api_router
from app.api.websocket import router as websocket_router

# Create FastAPI application instance
app = FastAPI(
    title="Subtitle Translator API",
    description="Backend API for subtitle translation tool",
    version="1.0.0",
    debug=settings.DEBUG,
    redirect_slashes=False,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Frontend development server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routes
app.include_router(api_router, prefix="/api")

# Register WebSocket routes (no /api prefix)
app.include_router(websocket_router)


@app.on_event("startup")
async def startup_event():
    """Initialize application on startup."""
    # Create upload directory if it doesn't exist
    settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    # Initialize database tables
    init_db()


@app.get("/")
async def root():
    """Root endpoint."""
    return {"message": "Subtitle Translator API", "version": "1.0.0"}


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG
    )
