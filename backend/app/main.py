from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import scripts, hooks, analytics, export

app = FastAPI(
    title="Video Script Generator with Hook Optimizer",
    description="Generate complete video scripts optimized for retention with AI-powered hooks",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(scripts.router, prefix="/api/scripts", tags=["scripts"])
app.include_router(hooks.router, prefix="/api/hooks", tags=["hooks"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["analytics"])
app.include_router(export.router, prefix="/api/export", tags=["export"])

@app.get("/")
async def root():
    return {"message": "Video Script Generator API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
