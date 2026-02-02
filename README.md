# AI Interview Coach

An AI-powered interview coaching application that helps candidates practice technical interviews with real-time feedback, scoring, and answer improvement suggestions.

## Architecture

```
frontend/ (Angular 19, standalone components)
    ↓ HTTP / SSE
backend/  (Spring Boot 3.3, Java 17)
    ↓ WebClient
LLM API   (OpenAI default / Claude / Gemini — switchable via config)
```

## Prerequisites

- **Java 17** (Amazon Corretto recommended)
- **Maven 3.9+**
- **Node.js 18+** and npm
- **Angular CLI 19** (`npm install -g @angular/cli`)
- An LLM API key (OpenAI, Anthropic, or Google)

## Quick Start

### 1. Backend

```bash
cd backend
export LLM_API_KEY=your-api-key-here    # or set in environment
mvn spring-boot:run
```

The backend starts on `http://localhost:8080`.

### 2. Frontend

```bash
cd frontend
npm install
ng serve
```

The frontend starts on `http://localhost:4200`.

### 3. Use the app

Open `http://localhost:4200`, select a role and difficulty, and start your interview.

## Features

- **Interview Simulation** — Practice with AI interviewers for Java Developer, Backend Engineer, or ML Engineer roles
- **Difficulty Levels** — Easy, Medium, and Hard modes with appropriate question complexity
- **Answer Scoring** — Get scored on technical accuracy, completeness, clarity, and depth (1-10)
- **Answer Improvement** — See AI-improved versions of your answers side-by-side
- **Session Summary** — Comprehensive report with per-question scores and feedback
- **SSE Streaming** — Real-time streaming responses from the LLM
- **Multi-Provider LLM** — Switch between OpenAI, Claude, and Gemini via config
- **Rate Limiting** — Sliding window rate limiting per IP
- **Cost Tracking** — Token-based cost calculation with daily limits
- **Interview History** — View past interview sessions
- **Markdown Rendering** — Rich text formatting in interviewer responses

## API Endpoints

### Chat

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/chat` | Simple chat (Phase 1) |

### Interview

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/interview/start` | Start a new interview |
| `POST` | `/api/interview/message` | Send a message |
| `GET` | `/api/interview/message/stream` | SSE streaming message |
| `POST` | `/api/interview/{id}/score` | Score the last answer |
| `POST` | `/api/interview/improve` | Get improved answer |
| `GET` | `/api/interview/{id}/summary` | Get session summary |
| `GET` | `/api/interview/history` | List past sessions |
| `DELETE` | `/api/interview/{id}` | End an interview |

### Admin

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/admin/usage` | Usage and cost stats |

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `LLM_PROVIDER` | `openai` | LLM provider: `openai`, `claude`, or `gemini` |
| `LLM_API_KEY` | — | API key for the selected provider |
| `LLM_MODEL` | `gpt-4o-mini` | Model name |
| `RATE_LIMIT_RPM` | `30` | Requests per minute per IP |
| `COST_INPUT_PER_MILLION` | `0.15` | Cost per million input tokens |
| `COST_OUTPUT_PER_MILLION` | `0.60` | Cost per million output tokens |
| `COST_DAILY_LIMIT` | `10.00` | Daily spending limit in USD |

### LLM Provider Examples

**OpenAI (default):**
```bash
export LLM_PROVIDER=openai
export LLM_API_KEY=sk-...
export LLM_MODEL=gpt-4o-mini
```

**Claude:**
```bash
export LLM_PROVIDER=claude
export LLM_API_KEY=sk-ant-...
export LLM_MODEL=claude-opus-4-5-20251101
```

**Gemini:**
```bash
export LLM_PROVIDER=gemini
export LLM_API_KEY=AI...
export LLM_MODEL=gemini-2.0-flash
```

## Project Structure

```
backend/
├── src/main/java/com/interviewcoach/
│   ├── config/          # CORS, WebClient, rate limiting, LLM properties
│   ├── controller/      # REST endpoints
│   ├── dto/             # Request/response records
│   │   └── llm/         # LLM provider DTOs
│   ├── model/           # Domain models (session, roles, scoring)
│   ├── prompt/          # Prompt template loader
│   └── service/         # Business logic
│       └── impl/        # LLM provider implementations
├── src/main/resources/
│   ├── prompts/         # System prompts (9 role/difficulty + scoring)
│   ├── application.yml
│   └── application-dev.yml

frontend/
├── src/app/
│   ├── core/services/   # Chat, Interview, SSE services
│   ├── features/
│   │   ├── chat/        # Chat page, message bubble, input, actions, scoring
│   │   ├── interview-setup/  # Role selection, difficulty selector
│   │   ├── summary/     # Session summary report
│   │   └── history/     # Interview history
│   ├── models/          # TypeScript interfaces
│   └── shared/          # Header, markdown pipe
```
