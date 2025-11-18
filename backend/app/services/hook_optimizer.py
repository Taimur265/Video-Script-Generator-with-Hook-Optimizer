from app.services.claude_service import claude_service
from app.schemas import Platform, HookRequest, HookResponse

class HookOptimizer:
    # Platform-specific hook configurations
    PLATFORM_CONFIG = {
        Platform.TIKTOK: {
            "duration": "1-3 seconds",
            "word_count": "5-15 words",
            "style": "punchy, pattern-interrupt, curiosity-driven",
            "tips": [
                "Start mid-action or with a surprising statement",
                "Use pattern interrupts to stop scrolling",
                "Address the viewer directly with 'you'",
                "Create curiosity gaps",
                "Use trending sounds/formats when applicable"
            ]
        },
        Platform.YOUTUBE: {
            "duration": "5-30 seconds",
            "word_count": "25-75 words",
            "style": "value-promise, curiosity, credibility",
            "tips": [
                "Promise specific value in first 5 seconds",
                "Preview the best part of your content",
                "Establish credibility quickly",
                "Use 'By the end of this video...' format",
                "Address common objections upfront"
            ]
        },
        Platform.INSTAGRAM: {
            "duration": "2-5 seconds",
            "word_count": "10-25 words",
            "style": "visual-first, relatable, trendy",
            "tips": [
                "Lead with the most visually striking moment",
                "Use relatable scenarios",
                "Incorporate trending audio",
                "Start with a question or bold claim",
                "Keep text overlays minimal but impactful"
            ]
        },
        Platform.LINKEDIN: {
            "duration": "5-15 seconds",
            "word_count": "20-50 words",
            "style": "professional, insightful, data-driven",
            "tips": [
                "Lead with a surprising statistic or insight",
                "Challenge conventional wisdom",
                "Promise actionable takeaways",
                "Establish professional credibility",
                "Use 'Here's what I learned...' format"
            ]
        }
    }

    async def generate_hooks(self, request: HookRequest) -> HookResponse:
        """Generate optimized hooks for the specified platform"""
        config = self.PLATFORM_CONFIG.get(request.platform, self.PLATFORM_CONFIG[Platform.YOUTUBE])

        system_prompt = f"""You are an expert video content strategist specializing in creating viral hooks for {request.platform.value}.

Your hooks must:
- Be {config['duration']} when spoken
- Be approximately {config['word_count']}
- Follow the style: {config['style']}
- Stop viewers from scrolling immediately
- Create curiosity or urgency
- Match the platform's culture and audience expectations

Generate hooks that are proven to increase retention rates."""

        user_prompt = f"""Generate {request.num_variations} different hook variations for a video about:

Topic: {request.topic}
Target Audience: {request.target_audience or 'General audience'}
Tone: {request.tone}

Return your response as JSON with this exact structure:
{{
    "hooks": ["hook 1", "hook 2", "hook 3"],
    "best_practices_applied": ["practice 1", "practice 2"]
}}

Each hook should use a different technique (curiosity gap, pattern interrupt, value promise, controversial take, question, etc.)"""

        result = await claude_service.generate_json(system_prompt, user_prompt)

        return HookResponse(
            hooks=result.get("hooks", []),
            platform=request.platform,
            hook_duration=config["duration"],
            tips=config["tips"]
        )

    async def analyze_hook(self, hook: str, platform: Platform) -> dict:
        """Analyze an existing hook and provide improvement suggestions"""
        config = self.PLATFORM_CONFIG.get(platform, self.PLATFORM_CONFIG[Platform.YOUTUBE])

        system_prompt = f"""You are an expert at analyzing video hooks for {platform.value}.
Evaluate hooks based on:
- Attention-grabbing power
- Curiosity generation
- Platform appropriateness
- Clarity and conciseness
- Emotional trigger"""

        user_prompt = f"""Analyze this hook and provide improvement suggestions:

Hook: "{hook}"
Platform: {platform.value}

Return as JSON:
{{
    "score": 1-10,
    "strengths": ["strength 1", "strength 2"],
    "weaknesses": ["weakness 1", "weakness 2"],
    "improved_version": "your improved hook here",
    "explanation": "brief explanation of changes"
}}"""

        return await claude_service.generate_json(system_prompt, user_prompt)


hook_optimizer = HookOptimizer()
