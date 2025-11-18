from fastapi import APIRouter, HTTPException
from app.schemas import (
    ScriptRequest, ScriptResponse, CTARequest, CTAResponse,
    Platform, ScriptStructure
)
from app.services.script_generator import script_generator

router = APIRouter()

@router.post("/generate", response_model=ScriptResponse)
async def generate_script(request: ScriptRequest):
    """Generate a complete video script with optimized structure and pacing"""
    try:
        return await script_generator.generate_script(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/cta/optimize", response_model=CTAResponse)
async def optimize_cta(request: CTARequest):
    """Generate optimized call-to-action variations"""
    try:
        return await script_generator.optimize_cta(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/structures")
async def get_script_structures():
    """Get available script structure templates"""
    structures = []
    for structure in ScriptStructure:
        template = script_generator.STRUCTURE_TEMPLATES.get(structure)
        structures.append({
            "id": structure.value,
            "name": structure.value.replace("_", " ").title(),
            "description": template["description"] if template else "",
            "sections": template["sections"] if template else []
        })
    return {"structures": structures}

@router.get("/platforms")
async def get_platforms():
    """Get available platforms with their configurations"""
    platforms = []
    for platform in Platform:
        platforms.append({
            "id": platform.value,
            "name": platform.value.title(),
            "wpm": script_generator.PLATFORM_WPM.get(platform, 150),
            "tips": script_generator.PLATFORM_TIPS.get(platform, [])
        })
    return {"platforms": platforms}
