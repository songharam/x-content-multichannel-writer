# Codex Open Source Support Program Notes

Use this document as a short project summary when applying for open-source support.

## Project

Naver Google Threads Writer

## One-Line Summary

An open-source web app that helps creators turn one content topic into platform-specific Naver blog, Google search, and Threads drafts while keeping OpenAI API keys server-side.

## Why It Matters

Creators often rewrite the same idea across multiple channels. This project makes that workflow simple, auditable, and self-hostable. It is useful for solo creators, educators, newsletter writers, bloggers, and small content teams that need a lightweight AI writing workflow without sending API keys to the browser.

## Open Source Fit

- Small JavaScript/Node codebase
- No paid framework lock-in
- Netlify-friendly deployment
- MIT license
- Tests included
- Clear security model for API keys
- Easy for contributors to inspect and improve prompts, UI, and server-side safeguards

## Maintainer Work Where Codex Helps

- Reviewing pull requests for security regressions
- Checking that API keys remain server-side
- Improving prompt quality and fallback behavior
- Adding tests for UI and API edge cases
- Refactoring without making the app harder for beginners to deploy
- Drafting documentation and issue triage responses

## Current Verification Commands

```powershell
npm.cmd run check
npm.cmd test
npm.cmd run package:netlify
```

## Non-Goals

- No automatic publishing to social platforms
- No browser-side API key storage
- No promise of SEO ranking, citation, traffic, or revenue
