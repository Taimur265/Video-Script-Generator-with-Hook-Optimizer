from fastapi import APIRouter, HTTPException
from app.schemas import AnalyticsData, PerformanceFeedback, Platform
from app.services.analytics_service import analytics_service
from typing import Optional

router = APIRouter()

@router.post("/store")
async def store_analytics(data: AnalyticsData):
    """Store analytics data for a script"""
    try:
        return await analytics_service.store_analytics(data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{script_id}")
async def get_analytics(script_id: str):
    """Get all analytics for a specific script"""
    try:
        analytics = await analytics_service.get_analytics(script_id)
        return {"script_id": script_id, "analytics": analytics}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/feedback", response_model=PerformanceFeedback)
async def generate_feedback(script_id: str, script_content: str, analytics: AnalyticsData):
    """Generate performance feedback based on analytics"""
    try:
        return await analytics_service.generate_feedback(script_id, script_content, analytics)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/suggestions/{platform}")
async def get_optimization_suggestions(platform: Platform):
    """Get optimization suggestions based on aggregated analytics"""
    try:
        return await analytics_service.get_optimization_suggestions(platform)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
