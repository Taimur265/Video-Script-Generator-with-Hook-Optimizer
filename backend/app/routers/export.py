from fastapi import APIRouter, HTTPException
from fastapi.responses import PlainTextResponse
from app.schemas import TeleprompterExport, TeleprompterSettings
import re

router = APIRouter()

@router.post("/teleprompter")
async def export_teleprompter(export_request: TeleprompterExport):
    """Export script in teleprompter format"""
    try:
        settings = export_request.settings or TeleprompterSettings()
        script = export_request.script_content

        # Process script for teleprompter
        lines = script.split('\n')
        formatted_lines = []
        timing_markers = []
        current_time = 0

        # Average words per second based on typical speaking rate
        words_per_second = 2.5

        for i, line in enumerate(lines):
            if not line.strip():
                formatted_lines.append("")
                continue

            # Check for section headers
            if line.strip().startswith('[') and line.strip().endswith(']'):
                section_name = line.strip()[1:-1]
                timing_markers.append({
                    "section": section_name,
                    "time_seconds": current_time,
                    "line_number": len(formatted_lines)
                })

                if settings.highlight_cues:
                    formatted_lines.append(f">>> {section_name} <<<")
                else:
                    formatted_lines.append(section_name)
            else:
                # Calculate timing for this line
                word_count = len(line.split())
                line_duration = word_count / words_per_second
                current_time += line_duration

                # Format line
                if settings.mirror_mode:
                    # Reverse text for mirror teleprompter
                    formatted_lines.append(line[::-1])
                else:
                    formatted_lines.append(line)

        formatted_script = '\n\n'.join(formatted_lines)

        return {
            "formatted_script": formatted_script,
            "timing_markers": timing_markers,
            "total_duration": int(current_time),
            "settings_applied": settings.model_dump()
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/teleprompter/text", response_class=PlainTextResponse)
async def export_teleprompter_text(export_request: TeleprompterExport):
    """Export script as plain text for teleprompter"""
    try:
        script = export_request.script_content

        # Clean up script for teleprompter
        # Remove section markers but keep content
        lines = script.split('\n')
        clean_lines = []

        for line in lines:
            if line.strip().startswith('[') and line.strip().endswith(']'):
                # Convert section header to visual break
                section = line.strip()[1:-1]
                clean_lines.append(f"\n--- {section} ---\n")
            elif line.strip():
                clean_lines.append(line)

        return '\n'.join(clean_lines)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/markdown")
async def export_markdown(script_content: str, title: str = "Video Script"):
    """Export script as formatted Markdown"""
    try:
        lines = script_content.split('\n')
        markdown_lines = [f"# {title}\n"]

        for line in lines:
            if line.strip().startswith('[') and line.strip().endswith(']'):
                section = line.strip()[1:-1]
                markdown_lines.append(f"\n## {section}\n")
            elif line.strip():
                markdown_lines.append(line)

        return {"markdown": '\n'.join(markdown_lines)}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/srt")
async def export_srt(script_content: str, words_per_minute: int = 150):
    """Export script as SRT subtitle format"""
    try:
        lines = [l for l in script_content.split('\n') if l.strip() and not (l.strip().startswith('[') and l.strip().endswith(']'))]

        srt_content = []
        words_per_second = words_per_minute / 60
        current_time = 0

        for i, line in enumerate(lines):
            word_count = len(line.split())
            duration = word_count / words_per_second

            start_time = format_srt_time(current_time)
            end_time = format_srt_time(current_time + duration)

            srt_content.append(f"{i + 1}")
            srt_content.append(f"{start_time} --> {end_time}")
            srt_content.append(line)
            srt_content.append("")

            current_time += duration

        return {"srt": '\n'.join(srt_content)}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def format_srt_time(seconds: float) -> str:
    """Format seconds to SRT time format (HH:MM:SS,mmm)"""
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    millis = int((seconds % 1) * 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"
