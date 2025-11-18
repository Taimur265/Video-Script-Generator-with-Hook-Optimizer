from app.services.claude_service import claude_service
from app.services.hook_optimizer import hook_optimizer
from app.schemas import (
    ScriptRequest, ScriptResponse, ScriptSection,
    PacingRecommendation, Platform, ScriptStructure,
    CTARequest, CTAResponse, HookRequest
)
from typing import List

class ScriptGenerator:
    # Words per minute by platform
    PLATFORM_WPM = {
        Platform.TIKTOK: 180,  # Fast-paced
        Platform.YOUTUBE: 150,  # Moderate
        Platform.INSTAGRAM: 170,  # Quick
        Platform.LINKEDIN: 140,  # Professional, measured
    }

    # Script structure templates
    STRUCTURE_TEMPLATES = {
        ScriptStructure.PROBLEM_AGITATE_SOLVE: {
            "sections": ["Hook", "Problem", "Agitation", "Solution", "CTA"],
            "description": "Identify a problem, intensify the pain, then present your solution",
            "time_distribution": [0.1, 0.2, 0.25, 0.35, 0.1]
        },
        ScriptStructure.LISTICLE: {
            "sections": ["Hook", "Introduction", "Point 1", "Point 2", "Point 3", "Summary", "CTA"],
            "description": "Present information in an easy-to-digest numbered format",
            "time_distribution": [0.1, 0.1, 0.2, 0.2, 0.2, 0.1, 0.1]
        },
        ScriptStructure.STORY_ARC: {
            "sections": ["Hook", "Setup", "Rising Action", "Climax", "Resolution", "CTA"],
            "description": "Follow a narrative structure to keep viewers engaged",
            "time_distribution": [0.1, 0.15, 0.25, 0.25, 0.15, 0.1]
        },
        ScriptStructure.HOOK_VALUE_CTA: {
            "sections": ["Hook", "Value Delivery", "CTA"],
            "description": "Simple format: grab attention, deliver value, call to action",
            "time_distribution": [0.15, 0.7, 0.15]
        },
        ScriptStructure.TUTORIAL: {
            "sections": ["Hook", "Overview", "Step 1", "Step 2", "Step 3", "Recap", "CTA"],
            "description": "Step-by-step instructional format",
            "time_distribution": [0.1, 0.1, 0.2, 0.2, 0.2, 0.1, 0.1]
        }
    }

    PLATFORM_TIPS = {
        Platform.TIKTOK: [
            "Keep energy high throughout - no slow moments",
            "Use jump cuts every 2-3 seconds to maintain pace",
            "Add text overlays for key points",
            "End with a strong call-to-action or loop",
            "Optimize for sound-on but work without audio too"
        ],
        Platform.YOUTUBE: [
            "Front-load value in the first 30 seconds",
            "Use pattern interrupts every 30-60 seconds",
            "Include timestamps for longer videos",
            "Ask for engagement (like/subscribe) naturally",
            "End screens and cards for retention"
        ],
        Platform.INSTAGRAM: [
            "Optimize for vertical format (9:16)",
            "First frame must be scroll-stopping",
            "Use trending audio when relevant",
            "Keep captions concise but engaging",
            "Include share-worthy moments"
        ],
        Platform.LINKEDIN: [
            "Lead with professional value or insight",
            "Use data and specific examples",
            "Maintain professional but personable tone",
            "Include actionable takeaways",
            "Engage with comments to boost reach"
        ]
    }

    async def generate_script(self, request: ScriptRequest) -> ScriptResponse:
        """Generate a complete video script based on the request"""

        wpm = self.PLATFORM_WPM.get(request.platform, 150)
        total_words = int((request.target_duration / 60) * wpm)
        structure = self.STRUCTURE_TEMPLATES.get(request.structure)

        # Generate hook if requested
        hook_text = None
        if request.include_hook:
            hook_request = HookRequest(
                topic=request.topic,
                platform=request.platform,
                target_audience=request.target_audience,
                tone=request.tone,
                num_variations=1
            )
            hook_response = await hook_optimizer.generate_hooks(hook_request)
            hook_text = hook_response.hooks[0] if hook_response.hooks else None

        # Generate main script content
        system_prompt = f"""You are an expert video scriptwriter specializing in {request.platform.value} content.

You create scripts that:
- Maximize viewer retention
- Match platform-specific pacing and style
- Follow proven copywriting frameworks
- Include natural transitions between sections
- Use conversational, engaging language

Target speaking rate: {wpm} words per minute
Total target words: {total_words}"""

        key_points_text = ""
        if request.key_points:
            key_points_text = f"\nKey points to cover: {', '.join(request.key_points)}"

        user_prompt = f"""Create a complete video script with the following specifications:

Topic: {request.topic}
Structure: {request.structure.value} - {structure['description']}
Sections needed: {', '.join(structure['sections'])}
Target duration: {request.target_duration} seconds
Target audience: {request.target_audience or 'General audience'}
Tone: {request.tone}{key_points_text}

{'Use this hook to start: ' + hook_text if hook_text else 'Create an engaging hook'}
{'Include a call-to-action at the end' if request.include_cta else ''}

Return as JSON with this structure:
{{
    "title": "Video title",
    "sections": [
        {{
            "name": "section name",
            "content": "full script content for this section",
            "duration_seconds": estimated duration,
            "word_count": number of words,
            "pacing_notes": "any specific delivery notes"
        }}
    ],
    "cta": "call to action text if applicable"
}}

Make sure the total word count is approximately {total_words} words."""

        result = await claude_service.generate_json(system_prompt, user_prompt)

        # Process sections
        sections = []
        for section_data in result.get("sections", []):
            sections.append(ScriptSection(
                name=section_data.get("name", ""),
                content=section_data.get("content", ""),
                duration_seconds=section_data.get("duration_seconds", 0),
                word_count=section_data.get("word_count", 0),
                pacing_notes=section_data.get("pacing_notes")
            ))

        # Calculate totals
        total_word_count = sum(s.word_count for s in sections)
        estimated_duration = int((total_word_count / wpm) * 60)

        # Generate full script
        full_script = "\n\n".join([
            f"[{s.name.upper()}]\n{s.content}" for s in sections
        ])

        # Generate pacing recommendations
        pacing_recommendations = self._generate_pacing_recommendations(
            sections, request.platform, wpm
        )

        return ScriptResponse(
            title=result.get("title", request.topic),
            hook=hook_text,
            sections=sections,
            cta=result.get("cta"),
            full_script=full_script,
            total_word_count=total_word_count,
            estimated_duration_seconds=estimated_duration,
            pacing_recommendations=pacing_recommendations,
            platform_tips=self.PLATFORM_TIPS.get(request.platform, [])
        )

    def _generate_pacing_recommendations(
        self,
        sections: List[ScriptSection],
        platform: Platform,
        wpm: int
    ) -> List[PacingRecommendation]:
        """Generate pacing recommendations for each section"""
        recommendations = []

        for section in sections:
            tips = []
            section_name = section.name.lower()

            if "hook" in section_name:
                tips = [
                    "Deliver with high energy and confidence",
                    "Minimize pauses - keep momentum",
                    "Use vocal variety to emphasize key words"
                ]
            elif "problem" in section_name or "agitat" in section_name:
                tips = [
                    "Use empathetic, understanding tone",
                    "Pause slightly after pain points for impact",
                    "Build intensity gradually"
                ]
            elif "solution" in section_name or "value" in section_name:
                tips = [
                    "Shift to confident, authoritative tone",
                    "Slow down slightly for key benefits",
                    "Use hand gestures to emphasize points"
                ]
            elif "cta" in section_name:
                tips = [
                    "Clear and direct delivery",
                    "Maintain energy to the very end",
                    "Make the action feel easy and natural"
                ]
            else:
                tips = [
                    "Maintain consistent energy",
                    "Use transitions to guide viewers",
                    f"Target {wpm} words per minute"
                ]

            recommendations.append(PacingRecommendation(
                section=section.name,
                duration_seconds=section.duration_seconds,
                words_per_minute=wpm,
                tips=tips
            ))

        return recommendations

    async def optimize_cta(self, request: CTARequest) -> CTAResponse:
        """Generate optimized call-to-action variations"""

        system_prompt = f"""You are an expert at creating compelling calls-to-action for {request.platform.value} videos.

Your CTAs:
- Feel natural and conversational
- Create urgency without being pushy
- Match the content's tone
- Are specific and actionable
- Consider platform-specific best practices"""

        user_prompt = f"""Based on this script content, generate optimized CTAs:

Script excerpt: {request.script_content[:500]}...

Goal: {request.goal}
Style: {request.style}
Platform: {request.platform.value}

Return as JSON:
{{
    "cta_variations": ["cta 1", "cta 2", "cta 3"],
    "placement_recommendation": "where to place the CTA in the video",
    "tips": ["tip 1", "tip 2"]
}}"""

        result = await claude_service.generate_json(system_prompt, user_prompt)

        return CTAResponse(
            cta_variations=result.get("cta_variations", []),
            placement_recommendation=result.get("placement_recommendation", ""),
            tips=result.get("tips", [])
        )


script_generator = ScriptGenerator()
