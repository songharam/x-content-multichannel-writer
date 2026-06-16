# Security Policy

## Supported Version

The `main` branch is the supported development version.

## Reporting a Vulnerability

Please open a private report if GitHub security advisories are enabled for the repository. If not, open an issue with:

- affected file or route
- reproduction steps
- expected behavior
- actual behavior
- whether secrets, generated content, or server-side OpenAI calls are affected

Do not include real API keys, access tokens, private prompts, or user data in public issues.

## Key Handling

This project is designed so OpenAI API keys are read only from:

- local `.env`
- Netlify environment variables

API keys must never be placed in:

- `index.html`
- `script.js`
- browser localStorage
- URL query strings
- public issue comments

