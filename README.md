# WASHINGTON AI

Washington is a futuristic personal AI assistant with a JARVIS-inspired command-centre interface.

## Current capabilities
- AI conversation through the OpenAI API; API credentials remain on the server.
- Browser speech input where supported by the browser.
- Spoken responses with a low-pitched voice preference. The exact male voice depends on the voices installed on the user's device; browser voice lists differ.
- Optional local conversation memory. When enabled, recent messages are stored in this browser's local storage and sent to the AI endpoint as context. Disable it or use **CLEAR MEMORY** to erase the saved snippets from this browser.
- A local mission/task list stored in the browser.
- Responsive interface, health endpoint and basic API rate limiting.

## Requirements
- Node.js 20 or newer
- An OpenAI API key with API access

## Run locally
1. Clone this repository.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env`.
4. Add your key to `OPENAI_API_KEY` in `.env`.
5. Start Washington: `npm start`
6. Open `http://localhost:3000`.

Set `OPENAI_MODEL` to a model enabled for your API account if the default is unavailable.

## Deploy on Render
1. Push this repository to GitHub.
2. Sign in to Render and choose **New > Blueprint**.
3. Select this repository. Render reads `render.yaml`.
4. In the created service's environment settings, add your private `OPENAI_API_KEY`.
5. Deploy and open the service URL.

Do not place API keys in frontend files, commit `.env`, or share keys in chat. The Render blueprint marks the API key as a secret to be entered in the hosting dashboard.

## Security and limitations
- The current memory and mission list are local to one browser, not a multi-user cloud database.
- There is no account login yet. Do not use this version to store confidential information or expose private parent/student records.
- Browser speech recognition and available voices vary by device and browser; microphone access normally requires HTTPS or localhost.
- Washington cannot control devices, send messages, access accounts, or perform external actions unless a separately configured and permissioned integration is added. It must not claim otherwise.

## Next engineering milestones
- Add authentication and per-user server-side storage before multi-user use.
- Add separately permissioned calendar, email and device integrations with confirmation and audit logs.
- Add a dedicated speech service if a consistent, natural male voice is required across devices.
