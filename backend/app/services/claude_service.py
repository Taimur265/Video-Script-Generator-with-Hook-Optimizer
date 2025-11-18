import os
import json
from anthropic import Anthropic
from dotenv import load_dotenv

load_dotenv()

class ClaudeService:
    def __init__(self):
        self.client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        self.model = "claude-sonnet-4-20250514"

    async def generate(self, system_prompt: str, user_prompt: str, max_tokens: int = 4096) -> str:
        """Generate content using Claude API"""
        try:
            message = self.client.messages.create(
                model=self.model,
                max_tokens=max_tokens,
                system=system_prompt,
                messages=[
                    {"role": "user", "content": user_prompt}
                ]
            )
            return message.content[0].text
        except Exception as e:
            raise Exception(f"Claude API error: {str(e)}")

    async def generate_json(self, system_prompt: str, user_prompt: str, max_tokens: int = 4096) -> dict:
        """Generate JSON content using Claude API"""
        json_system = system_prompt + "\n\nIMPORTANT: Respond ONLY with valid JSON. No additional text or explanation."
        response = await self.generate(json_system, user_prompt, max_tokens)

        # Clean response and parse JSON
        response = response.strip()
        if response.startswith("```json"):
            response = response[7:]
        if response.startswith("```"):
            response = response[3:]
        if response.endswith("```"):
            response = response[:-3]

        try:
            return json.loads(response.strip())
        except json.JSONDecodeError as e:
            raise Exception(f"Failed to parse JSON response: {str(e)}")


claude_service = ClaudeService()
