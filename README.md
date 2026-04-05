# The Productivity Hub

A modern, privacy-first SaaS collaboration platform with video meetings, AI transcription, real-time team chat, shared notes, whiteboards, and external integrations.

Built like Zoom + Microsoft Teams, but more modern and AI-powered.

---

## Architecture

```
meetin/
├── apps/
│   ├── web/                    # React + Vite + Tailwind frontend
│   │   ├── src/
│   │   │   ├── components/     # Reusable UI components
│   │   │   ├── hooks/          # Custom React hooks
│   │   │   ├── layouts/        # Page layouts
│   │   │   ├── lib/            # Utility libraries
│   │   │   ├── pages/          # Route pages
│   │   │   ├── store/          # Zustand state management
│   │   │   ├── App.tsx         # Main app with routing
│   │   │   ├── main.tsx        # Entry point
│   │   │   └── index.css       # Tailwind + global styles
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   ├── tailwind.config.js
│   │   └── package.json
│   └── server/                 # Node.js + Express + MongoDB backend
│       ├── src/
│       │   ├── controllers/    # Request handlers
│       │   ├── middleware/     # Auth, error handling
│       │   ├── models/         # Mongoose schemas
│       │   ├── routes/         # Express routers
│       │   ├── services/       # Business logic (LiveKit, Whisper, Ollama)
│       │   └── index.ts        # Server entry + Socket.io
│       └── package.json
├── packages/
│   └── shared/                 # Shared TypeScript types
│       └── src/index.ts
├── .env.example
├── pnpm-workspace.yaml
└── package.json
```

---

## Features

### 1. Video Meetings
- **LiveKit SFU** for scalable video routing
- One-click create/join via URL
- Video grid with participant count
- Mute/unmute microphone
- Toggle camera on/off
- Screen sharing
- Real-time participant list

### 2. Real-Time Chat
- **Socket.io** powered messaging
- Typing indicators
- Message timestamps
- Persistent message history (MongoDB)
- Per-room chat channels

### 3. Team Collaboration
- **Channels** (public/private) for organized team communication
- **Shared Notes** with persistent storage
- **Whiteboard** with drawing tools (rectangle, ellipse, line, arrow, freehand, text)
- Export whiteboard as PNG

### 4. AI Features
- **Whisper** speech-to-text transcription
- **Ollama** local LLM for post-meeting summaries
- Automatic extraction of:
  - Action items
  - Key discussion points
  - Meeting summary

### 5. Integrations
- Google Calendar (webhook structure)
- Notion (webhook structure)
- WhatsApp reminders (webhook structure)

### 6. Authentication
- Clerk integration scaffolded (Google + GitHub OAuth)
- Guest access system (no auth required for meetings)
- Optional auth for protected routes

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + TypeScript |
| Styling | Tailwind CSS |
| State | Zustand |
| Routing | React Router v6 |
| Video | LiveKit (SFU) |
| Real-time | Socket.io |
| Backend | Node.js + Express + TypeScript |
| Database | MongoDB + Mongoose |
| AI | Whisper (STT) + Ollama (summaries) |
| Auth | Clerk (OAuth) |

---

## Setup Instructions

### Prerequisites

- **Node.js** 18+ 
- **pnpm** 8+
- **MongoDB** (local or Atlas)
- **LiveKit** account (cloud or self-hosted)
- **Ollama** (optional, for AI summaries)
- **Whisper** (optional, for transcription)

### 1. Clone & Install

```bash
cd meetin
pnpm install
```

### 2. Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required variables:

```env
# Server
PORT=4000
FRONTEND_URL=http://localhost:5173

# MongoDB (get from MongoDB Atlas or use local)
MONGODB_URI=mongodb://localhost:27017/productivity-hub

# LiveKit (get from https://cloud.livekit.io)
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret

# Ollama (optional - for AI summaries)
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=llama3

# Whisper (optional - for transcription)
WHISPER_MODEL=base
```

### 3. Start Ollama (optional, for AI summaries)

```bash
# Install Ollama: https://ollama.ai
ollama pull llama3
ollama serve
```

### 4. Run the Application

**Option A: Run both in one command**
```bash
pnpm dev
```

**Option B: Run separately (recommended)**

Terminal 1 - Backend:
```bash
pnpm dev:server
```

Terminal 2 - Frontend:
```bash
pnpm dev:web
```

### 5. Access the App

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:4000
- **Health Check:** http://localhost:4000/health

---

## API Endpoints

### Meetings
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/meetings` | Create a meeting |
| GET | `/api/meetings` | List all meetings (auth) |
| GET | `/api/meetings/:roomName` | Get meeting details |
| PATCH | `/api/meetings/:roomName` | Update meeting |
| POST | `/api/meetings/:roomName/end` | End meeting |
| DELETE | `/api/meetings/:roomName` | Delete meeting |

### LiveKit
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/livekit/token?roomName=X&identity=Y` | Generate join token |

### Messages
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/messages/:roomId` | Get messages for a room |
| POST | `/api/messages/:roomId` | Send a message |
| DELETE | `/api/messages/:roomId/:messageId` | Delete a message |

### Channels
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/channels` | List all channels |
| POST | `/api/channels` | Create a channel |
| GET | `/api/channels/:id` | Get channel details |
| PATCH | `/api/channels/:id` | Update channel |
| DELETE | `/api/channels/:id` | Delete channel |
| POST | `/api/channels/:id/members` | Add member |
| DELETE | `/api/channels/:id/members` | Remove member |

### Notes
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/notes` | List notes |
| POST | `/api/notes` | Create a note |
| GET | `/api/notes/:id` | Get note |
| PATCH | `/api/notes/:id` | Update note |
| DELETE | `/api/notes/:id` | Delete note |
| POST | `/api/notes/:id/collaborators` | Add collaborator |

### Whiteboards
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/whiteboards` | List whiteboards |
| POST | `/api/whiteboards` | Create whiteboard |
| GET | `/api/whiteboards/:id` | Get whiteboard |
| PATCH | `/api/whiteboards/:id` | Update whiteboard |
| POST | `/api/whiteboards/:id/elements` | Add element |
| DELETE | `/api/whiteboards/:id` | Delete whiteboard |

### AI
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/ai/transcribe` | Transcribe audio file |
| POST | `/api/ai/summarize` | Generate meeting summary |

### Integrations
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/integrations` | List user integrations |
| POST | `/api/integrations` | Create/update integration |
| PATCH | `/api/integrations/:id` | Toggle integration |
| DELETE | `/api/integrations/:id` | Remove integration |
| POST | `/api/integrations/webhooks/google-calendar` | Google Calendar webhook |
| POST | `/api/integrations/webhooks/notion` | Notion webhook |
| POST | `/api/integrations/webhooks/whatsapp` | WhatsApp webhook |

---

## Socket.io Events

### Client → Server
| Event | Payload | Description |
|-------|---------|-------------|
| `chat:join` | `{ roomId }` | Join a chat room |
| `chat:leave` | `{ roomId }` | Leave a chat room |
| `chat:message` | `{ roomId, senderId, senderName, content, type }` | Send a message |
| `chat:typing` | `{ roomId, userId, isTyping }` | Typing indicator |
| `chat:delete` | `{ roomId, messageId }` | Delete a message |
| `whiteboard:update` | `{ whiteboardId, element }` | Update whiteboard element |
| `whiteboard:clear` | `{ whiteboardId }` | Clear whiteboard |
| `presence:join` | `{ roomId, userId }` | User presence join |
| `presence:leave` | `{ roomId, userId }` | User presence leave |

### Server → Client
| Event | Payload | Description |
|-------|---------|-------------|
| `chat:message` | `Message` | New message received |
| `chat:typing` | `{ userId, isTyping }` | User typing status |
| `chat:deleted` | `{ messageId }` | Message deleted |
| `chat:user-joined` | `{ userId }` | User joined room |
| `chat:user-left` | `{ userId }` | User left room |
| `whiteboard:update` | `{ element, updatedBy }` | Whiteboard element updated |
| `whiteboard:clear` | `{ clearedBy }` | Whiteboard cleared |
| `presence:join` | `{ userId }` | User presence joined |
| `presence:leave` | `{ userId }` | User presence left |

---

## MongoDB Schemas

### Meeting
```typescript
{
  roomName: string (unique, indexed)
  title: string
  createdBy: string
  createdAt: Date
  guestAccess: boolean
  status: "scheduled" | "active" | "ended"
  scheduledAt?: Date
  duration?: number
  participants: string[]
  recordings?: [{ id, url, startedAt, endedAt, size }]
  summary?: { transcript, actionItems, keyPoints, generatedAt }
}
```

### Message
```typescript
{
  roomId: string (indexed)
  senderId: string
  senderName: string
  content: string
  createdAt: Date (indexed)
  updatedAt?: Date
  type: "text" | "system" | "file"
  fileUrl?: string
}
```

### Channel
```typescript
{
  name: string (indexed)
  description?: string
  type: "public" | "private"
  createdBy: string
  members: string[]
  createdAt: Date
  updatedAt: Date
}
```

### Note
```typescript
{
  title: string
  content: string
  yjsDocId: string (indexed)
  meetingId?: string (indexed)
  channelId?: string (indexed)
  createdBy: string
  collaborators: string[]
  createdAt: Date
  updatedAt: Date
}
```

### Whiteboard
```typescript
{
  title: string
  meetingId?: string (indexed)
  channelId?: string (indexed)
  createdBy: string
  elements: [{ id, type, x, y, width, height, color, strokeWidth, content, points }]
  createdAt: Date
  updatedAt: Date
}
```

### Integration
```typescript
{
  type: "google-calendar" | "notion" | "whatsapp"
  userId: string (indexed)
  enabled: boolean
  config: Record<string, any>
  createdAt: Date
}
```

---

## Usage Guide

### Creating a Meeting
1. Go to http://localhost:5173
2. Enter a meeting title (room name is optional, auto-generated)
3. Click "Create Meeting"
4. Share the URL with others: `http://localhost:5173/meeting/{roomName}`

### Using the Meeting Room
- **Camera**: Toggle with the video icon
- **Mic**: Toggle with the mic icon
- **Screen Share**: Click the monitor icon
- **Chat**: Click the message icon to open chat panel
- **Notes**: Click the file icon to open meeting notes
- **AI Summary**: Click "AI Summary" to generate post-meeting summary
- **Leave**: Click "Leave" to exit

### Team Channels
1. Navigate to `/channels` from the dashboard
2. Create public or private channels
3. Chat in real-time with typing indicators

### Notes
1. Navigate to `/notes`
2. Create, edit, and delete notes
3. Notes can be linked to meetings or channels

### Whiteboard
1. Navigate to `/whiteboard`
2. Select drawing tools from the toolbar
3. Choose color and stroke width
4. Save to persist, export as PNG

---

## Deployment

### Frontend (Vercel/Netlify)
```bash
cd apps/web
pnpm build
# Deploy the dist/ folder
```

### Backend (Railway/Render/Heroku)
```bash
cd apps/server
pnpm build
# Deploy with node dist/index.js
# Set environment variables in your platform
```

### Docker (optional)
Create `Dockerfile` in each app directory and use docker-compose for local development.

---

## Troubleshooting

### LiveKit connection fails
- Verify `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` are correct
- Check that your LiveKit project is active

### MongoDB connection fails
- Verify `MONGODB_URI` is correct
- For local MongoDB: `mongod` must be running
- For Atlas: check IP whitelist and credentials

### AI Summary not working
- Ensure Ollama is running: `ollama serve`
- Pull the model: `ollama pull llama3`
- Check `OLLAMA_URL` is correct (default: `http://localhost:11434`)

### Transcription not working
- Install Whisper: `pip install openai-whisper`
- Set `WHISPER_MODEL` to desired model size (tiny, base, small, medium, large)

### Socket.io not connecting
- Ensure frontend URL matches `FRONTEND_URL` in server env
- Check CORS configuration in server/index.ts

---

## License

MIT
