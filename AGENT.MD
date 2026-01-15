# HUF Agent React Integration

This documentation covers the implementation of the React Frontend connected to the HUF Agent backend.

## 1. API Integration (`useHufChat.js`)

The core logic resides in `src/hooks/useHufChat.js`. It utilizes the standard Frappe RPC and REST APIs.

### Endpoints Used

| Action | Method | Endpoint | Description |
|--------|--------|----------|-------------|
| **New Conversation** | `POST` | `/api/method/huf.ai.agent_chat.new_conversation` | Starts a new thread. Returns `conversation_id`. |
| **Send Message** | `POST` | `/api/method/huf.ai.agent_chat.send_message_to_conversation` | Sends a message to an existing thread. |
| **List History** | `GET` | `/api/resource/Agent Conversation` | Fetches list of past chats. Ordered by `modified desc`. |
| **Get Messages** | `GET` | `/api/resource/Agent Message` | Fetches messages for a specific chat ID. Ordered by `creation asc`. |

### Logic Flow

1.  **Initialization**:
    - Hook loads `apiKey` and `apiSecret` from `.env`.
    - `fetchHistory()` is called to populate the sidebar.

2.  **Starting New Chat**:
    - `startNewChat()` clears `currentConversationId` and `messages`.
    - User types message -> `sendMessage()` detects `null` ID.
    - Calls `new_conversation` endpoint.
    - Receives `conversation_id` -> Sets it as state.
    - Refreshes History list.

3.  **Returning User**:
    - select an item in Sidebar -> `loadConversation(id)`.
    - Calls `Agent Message` resource API with filters.
    - Populates `messages` state.
    - User sends message -> `sendMessage()` detects existing ID.
    - Calls `send_message_to_conversation`.

## 2. Components

### `ChatInterface.jsx`
- Main Layout container.
- Manages the split view (Sidebar + Content).
- Displays Header and Footer status.

### `Sidebar.jsx`
- Displays list of `conversations`.
- Handles selection events.
- "New Chat" action.

### `MessageList.jsx` & `MessageBubble.jsx`
- Renders the chat stream.
- Uses `react-markdown` for rich text.
- Supports "Streaming" state visuals (cursor animation).

### `MessageInput.jsx`
- Clean, floating input interface.
- Handles submission and loading states.

## 3. Styling / Design System
- **Framework**: Tailwind CSS v4.
- **Theme**: Dark Mode (Zinc palette).
- **Core Variables**: Defined in `src/index.css` (mapped to Tailwind colors like `bg-primary`, `text-muted-foreground`).

## 4. Configuration
Ensure your `.env` file is set:

```env
VITE_HUF_BASE_URL=https://your-huf-site.com
VITE_HUF_AGENT_NAME=YourAgentName
VITE_HUF_API_KEY=key
VITE_HUF_API_SECRET=secret
```
