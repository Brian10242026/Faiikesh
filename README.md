# WASHINGTON AI

A futuristic, voice-enabled personal AI assistant starter project.

## Features
- Responsive sci-fi command-centre interface
- AI chat powered by the OpenAI API (server-side; the key is never sent to the browser)
- Browser speech recognition where supported
- Conversation context during a session
- API health check and basic request rate limiting

## Requirements
- Node.js 20 or newer
- An OpenAI API key with API access

## Run locally
1. Clone this repository.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env`.
4. Put your API key in `OPENAI_API_KEY` in `.env`.
5. Start Washington: `npm start`
6. Open `http://localhost:3000`.

Set `OPENAI_MODEL` to a model available to your API account if the default is not enabled.

## Security
Never commit `.env`, publish API keys, or put secrets in frontend code. The included `.gitignore` excludes `.env`.

## Roadmap
- Persistent, user-controlled memory
- Optional spoken responses and wake-word experience
- Secure authentication and personal settings
- Approved integrations for calendar, email, and smart-home services
- Task confirmation and audit history before external actions

Washington is a software project inspired by fictional AI assistants. It does not have unrestricted access to devices or accounts.
