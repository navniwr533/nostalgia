# Retro Chatroom

A retro chatroom where users pick a date + region, then chat with multiple AI "random people" from that era.

## How it works

- **Frontend**: Nostalgic chat UI (single-page HTML/JS). Keeps local conversation history.
- **Backend**: A tiny Cloudflare Worker acting as a secure proxy to OpenRouter.
- **Model strategy**: Use a lightweight model by default with 1 call to bootstrap the chat and 1 call per user message.
- **Context boost**: Ship small era packs (JSON with events, slang, music, memes) that are injected into prompts.
- **Fail-safe**: When daily limits hit, fall back to offline scripted chats from era packs.

## File structure

/ (repo root)
├─ worker/                 # Cloudflare Worker (serverless proxy to OpenRouter)
│  ├─ wrangler.toml
│  └─ src/index.ts
├─ web/                    # Frontend SPA
│  ├─ index.html
│  ├─ style.css
│  ├─ app.js
│  ├─ data/eras.json       # global packs (events/memes/slang by year & region)
│  └─ assets/*
└─ README.md
