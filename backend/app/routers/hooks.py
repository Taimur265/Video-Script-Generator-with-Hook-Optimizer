from fastapi import APIRouter, HTTPException
from app.schemas import HookRequest, HookResponse, Platform
from app.services.hook_optimizer import hook_optimizer

router = APIRouter()

@router.post("/generate", response_model=HookResponse)
async def generate_hooks(request: HookRequest):
    """Generate optimized hooks for the specified platform"""
    try:
        return await hook_optimizer.generate_hooks(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/analyze")
async def analyze_hook(hook: str, platform: Platform):
    """Analyze an existing hook and provide improvement suggestions"""
    try:
        return await hook_optimizer.analyze_hook(hook, platform)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/tips/{platform}")
async def get_platform_tips(platform: Platform):
    """Get hook optimization tips for a specific platform"""
    config = hook_optimizer.PLATFORM_CONFIG.get(platform)
    if not config:
        raise HTTPException(status_code=404, detail="Platform not found")

    return {
        "platform": platform.value,
        "duration": config["duration"],
        "word_count": config["word_count"],
        "style": config["style"],
        "tips": config["tips"]
    }
