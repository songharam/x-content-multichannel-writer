# Contributing

Thanks for considering a contribution.

## Development

```powershell
npm.cmd run check
npm.cmd test
npm.cmd start
```

## Pull Request Checklist

- Keep the app simple and usable on mobile and desktop.
- Do not expose API keys or secrets in browser code.
- Keep OpenAI calls inside `server.js`, `lib/app-api.js`, or `netlify/functions`.
- Add or update tests for API, UI, or deployment behavior when changing behavior.
- Run:

```powershell
npm.cmd run check
npm.cmd test
```

## Scope

Good contributions:

- Better prompt structure for safer generated drafts
- UI clarity and accessibility improvements
- Netlify deployment hardening
- Tests that prevent API-key exposure or broken copy buttons
- Documentation improvements

Please avoid:

- Auto-publishing to external platforms
- Storing user API keys in localStorage
- Adding heavy dependencies without a clear need
- Guaranteeing SEO, search citation, revenue, or traffic outcomes

