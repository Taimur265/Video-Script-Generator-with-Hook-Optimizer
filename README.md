# Video Script Generator with Hook Optimizer

An AI-powered video script generator that creates retention-optimized scripts with platform-specific hooks, pacing recommendations, and performance analytics feedback.

## Features

### Core Functionality

- **Hook Generation**: Platform-optimized hooks for TikTok (3-second), YouTube (30-second), Instagram, and LinkedIn
- **Script Structure Templates**:
  - Problem-Agitate-Solve
  - Listicle
  - Story Arc
  - Hook-Value-CTA
  - Tutorial
- **Platform-Specific Pacing**: Customized words-per-minute and delivery recommendations
- **CTA Optimization**: AI-generated call-to-action variations
- **Teleprompter Export**: Formatted scripts with timing markers and mirror mode
- **Performance Feedback Loop**: Analytics integration for continuous improvement

### Tech Stack

- **Backend**: FastAPI, Python 3.9+, Claude API (Anthropic)
- **Frontend**: React 18, Vite, Tailwind CSS
- **AI**: Claude claude-sonnet-4-20250514 for content generation

## Getting Started

### Prerequisites

- Python 3.9+
- Node.js 18+
- Anthropic API key

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Create environment file:
   ```bash
   cp .env.example .env
   ```

5. Add your Anthropic API key to `.env`:
   ```
   ANTHROPIC_API_KEY=your_api_key_here
   ```

6. Start the backend server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open http://localhost:5173 in your browser

## API Endpoints

### Scripts
- `POST /api/scripts/generate` - Generate a complete video script
- `POST /api/scripts/cta/optimize` - Optimize call-to-action
- `GET /api/scripts/structures` - Get available script structures
- `GET /api/scripts/platforms` - Get platform configurations

### Hooks
- `POST /api/hooks/generate` - Generate platform-optimized hooks
- `POST /api/hooks/analyze` - Analyze and improve existing hooks
- `GET /api/hooks/tips/{platform}` - Get platform-specific tips

### Analytics
- `POST /api/analytics/store` - Store performance metrics
- `GET /api/analytics/{script_id}` - Get analytics for a script
- `POST /api/analytics/feedback` - Generate AI-powered feedback
- `GET /api/analytics/suggestions/{platform}` - Get optimization suggestions

### Export
- `POST /api/export/teleprompter` - Export for teleprompter with settings
- `POST /api/export/teleprompter/text` - Export as plain text
- `POST /api/export/markdown` - Export as Markdown
- `POST /api/export/srt` - Export as SRT subtitles

## Usage

### Generating a Script

1. Select your target platform (TikTok, YouTube, Instagram, LinkedIn)
2. Choose a script structure template
3. Enter your topic and key points
4. Set target duration and tone
5. Click "Generate Script"

### Optimizing Hooks

1. Navigate to "Hook Optimizer" tab
2. Enter your video topic
3. Select platform and number of variations
4. Review generated hooks with platform-specific tips
5. Copy your favorite hook

### Using Teleprompter

1. Generate or load a script
2. Navigate to "Teleprompter" tab
3. Adjust settings (font size, scroll speed, mirror mode)
4. Click "Prepare Teleprompter"
5. Export or use directly

### Tracking Performance

1. Navigate to "Analytics" tab
2. Enter your video's performance metrics
3. Click "Get Feedback" for AI-powered analysis
4. Review hook/CTA performance and improvement suggestions

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI application
│   │   ├── routers/             # API route handlers
│   │   │   ├── scripts.py
│   │   │   ├── hooks.py
│   │   │   ├── analytics.py
│   │   │   └── export.py
│   │   ├── services/            # Business logic
│   │   │   ├── claude_service.py
│   │   │   ├── script_generator.py
│   │   │   ├── hook_optimizer.py
│   │   │   └── analytics_service.py
│   │   └── schemas/             # Pydantic models
│   │       └── script.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Main application
│   │   ├── components/          # React components
│   │   │   ├── ScriptForm.jsx
│   │   │   ├── ScriptEditor.jsx
│   │   │   ├── HookGenerator.jsx
│   │   │   ├── TeleprompterView.jsx
│   │   │   └── AnalyticsPanel.jsx
│   │   ├── services/            # API client
│   │   │   └── api.js
│   │   └── hooks/               # Custom React hooks
│   │       └── useScriptGenerator.js
│   └── package.json
└── README.md
```

## Platform-Specific Tips

### TikTok
- 180 WPM fast-paced delivery
- 1-3 second hooks with pattern interrupts
- Jump cuts every 2-3 seconds

### YouTube
- 150 WPM moderate pace
- 5-30 second hooks with value promise
- Pattern interrupts every 30-60 seconds

### Instagram
- 170 WPM quick delivery
- 2-5 second visual-first hooks
- Optimize for vertical (9:16)

### LinkedIn
- 140 WPM professional pace
- 5-15 second insight-driven hooks
- Data and specific examples

## License

MIT License

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request
