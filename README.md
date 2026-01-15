# HUF Chat React App Walkthrough

I have successfully created a standalone React application that connects to your HUF Agent via the REST API, matching the pattern used in the official HUF frontend.

## Features
- **Premium Chat UI**: Dark mode design built with **Tailwind CSS**.
- **Simulated Streaming**: Mimics the "typing" effect of the agent for a responsive feel, while using the standard REST endpoints.
- **REST Integration**: Connects to `huf.ai.agent_chat` endpoints via standard `POST` requests with token authentication.
- **Configuration**: Easy setup via `.env` file.

## Setup Instructions

1. **Configure Environment**
   Update `.env` with your actual credentials:
   ```env
   VITE_HUF_BASE_URL=https://your-huf-server.com
   VITE_HUF_AGENT_NAME=your-agent-name
   VITE_HUF_API_KEY=your_api_key
   VITE_HUF_API_SECRET=your_api_secret
   ```

2. **Run the Application**
   ```bash
   npm run dev
   ```

3. **Open in Browser**
   Visit `http://localhost:5173`.

## Architecture
- **Tech Stack**: Vite, React, Tailwind CSS.
- **State Management**: Custom `useHufChat` hook.
- **API**: Uses `fetch` to call:
    - `/api/method/huf.ai.agent_chat.new_conversation`
    - `/api/method/huf.ai.agent_chat.send_message_to_conversation`

## Verification
- Run `npm run build` to verify the production build (Passed).
- Manual verification required for API connectivity (needs valid credentials).
