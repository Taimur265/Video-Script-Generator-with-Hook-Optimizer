from app.services.claude_service import claude_service
from app.schemas import AnalyticsData, PerformanceFeedback, Platform
from typing import Dict, List
from datetime import datetime
import json

class AnalyticsService:
    def __init__(self):
        # In-memory storage for demo (would use database in production)
        self.analytics_store: Dict[str, List[AnalyticsData]] = {}
        self.scripts_store: Dict[str, dict] = {}

    async def store_analytics(self, data: AnalyticsData) -> dict:
        """Store analytics data for a script"""
        if data.script_id not in self.analytics_store:
            self.analytics_store[data.script_id] = []

        self.analytics_store[data.script_id].append(data)

        return {
            "status": "stored",
            "script_id": data.script_id,
            "recorded_at": data.recorded_at.isoformat()
        }

    async def get_analytics(self, script_id: str) -> List[AnalyticsData]:
        """Get all analytics for a script"""
        return self.analytics_store.get(script_id, [])

    async def generate_feedback(self, script_id: str, script_content: str, analytics: AnalyticsData) -> PerformanceFeedback:
        """Generate performance feedback based on analytics"""

        # Benchmark values by platform
        benchmarks = {
            Platform.TIKTOK: {
                "retention_rate": 0.50,
                "engagement_rate": 0.08,
                "ctr": 0.02
            },
            Platform.YOUTUBE: {
                "retention_rate": 0.40,
                "engagement_rate": 0.04,
                "ctr": 0.03
            },
            Platform.INSTAGRAM: {
                "retention_rate": 0.45,
                "engagement_rate": 0.06,
                "ctr": 0.025
            },
            Platform.LINKEDIN: {
                "retention_rate": 0.35,
                "engagement_rate": 0.05,
                "ctr": 0.04
            }
        }

        benchmark = benchmarks.get(analytics.platform, benchmarks[Platform.YOUTUBE])

        system_prompt = """You are a video content analytics expert who provides actionable feedback to improve video performance.

Analyze the metrics against platform benchmarks and provide specific, actionable recommendations."""

        user_prompt = f"""Analyze this video's performance and provide improvement recommendations:

Script Content (first 500 chars): {script_content[:500]}...

Performance Metrics:
- Views: {analytics.views}
- Watch Time: {analytics.watch_time_seconds} seconds
- Retention Rate: {analytics.retention_rate * 100:.1f}% (benchmark: {benchmark['retention_rate'] * 100:.0f}%)
- Engagement Rate: {analytics.engagement_rate * 100:.2f}% (benchmark: {benchmark['engagement_rate'] * 100:.1f}%)
- Click-through Rate: {analytics.click_through_rate * 100:.2f}% (benchmark: {benchmark['ctr'] * 100:.1f}%)

Platform: {analytics.platform.value}

Return as JSON:
{{
    "improvements": ["specific improvement 1", "specific improvement 2", "specific improvement 3"],
    "hook_performance": "analysis of hook effectiveness based on retention",
    "cta_performance": "analysis of CTA effectiveness based on CTR",
    "recommended_changes": ["specific script change 1", "specific script change 2"]
}}"""

        result = await claude_service.generate_json(system_prompt, user_prompt)

        return PerformanceFeedback(
            script_id=script_id,
            analytics=analytics,
            improvements=result.get("improvements", []),
            hook_performance=result.get("hook_performance", ""),
            cta_performance=result.get("cta_performance", ""),
            recommended_changes=result.get("recommended_changes", [])
        )

    async def get_optimization_suggestions(self, platform: Platform) -> dict:
        """Get general optimization suggestions based on aggregated analytics"""

        # Aggregate data for the platform
        platform_data = []
        for script_id, analytics_list in self.analytics_store.items():
            for data in analytics_list:
                if data.platform == platform:
                    platform_data.append(data)

        if not platform_data:
            return {
                "platform": platform.value,
                "suggestions": [
                    "Start tracking analytics to receive personalized suggestions",
                    "Focus on hook optimization for better retention",
                    "Test different CTA styles to improve click-through rates"
                ],
                "data_points": 0
            }

        # Calculate averages
        avg_retention = sum(d.retention_rate for d in platform_data) / len(platform_data)
        avg_engagement = sum(d.engagement_rate for d in platform_data) / len(platform_data)
        avg_ctr = sum(d.click_through_rate for d in platform_data) / len(platform_data)

        suggestions = []

        if avg_retention < 0.4:
            suggestions.append("Hook optimization needed - try more pattern interrupts and curiosity gaps")
        if avg_engagement < 0.05:
            suggestions.append("Increase engagement prompts throughout the script")
        if avg_ctr < 0.02:
            suggestions.append("Strengthen your CTA - make it more specific and urgent")

        if not suggestions:
            suggestions.append("Your content is performing well! Continue testing variations to optimize further.")

        return {
            "platform": platform.value,
            "suggestions": suggestions,
            "averages": {
                "retention_rate": round(avg_retention, 3),
                "engagement_rate": round(avg_engagement, 4),
                "click_through_rate": round(avg_ctr, 4)
            },
            "data_points": len(platform_data)
        }


analytics_service = AnalyticsService()
