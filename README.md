# Naver Google Threads Writer

하나의 콘텐츠 주제나 짧은 메모를 입력하면 세 가지 발행용 원고를 한 번에 만드는 작은 웹앱입니다.

- 네이버 블로그용 긴 글: 바로 복사해 다듬을 수 있는 긴 원고
- 구글 검색용 글: 제목, 메타 설명, 본문, FAQ
- 스레드용 짧은 글: 첫 줄 훅, 짧은 문장 흐름, 댓글 유도 문장

OpenAI API 키는 브라우저에 노출하지 않습니다. 로컬 서버나 Netlify Functions에서만 환경변수로 읽습니다.

## Why This Exists

크리에이터와 블로거는 같은 소재를 네이버 블로그, 구글 검색용 글, 스레드 글로 계속 다시 써야 합니다. 이 앱은 하나의 주제를 플랫폼별 원고로 나누는 과정을 단순화합니다.

이 프로젝트는 오픈소스로 운영하기 좋도록 작은 범위, 명확한 테스트, Netlify 배포 구성을 유지합니다.

## Features

- One input for a content topic or short memo
- Three separated copy-ready outputs: Naver, Google, Threads
- Daily usage limit support per browser client
- Local fallback output when OpenAI is not configured or quota is unavailable
- Netlify Functions deployment without exposing API keys
- Test suite for API behavior, UI structure, Netlify packaging, and env loading

## Quick Start

```powershell
npm.cmd run check
npm.cmd test
npm.cmd start
```

Open the app:

```text
http://localhost:5177/
```

## Environment Variables

Create a local `.env` file from `.env.example`.

```text
OPENAI_API_KEY=replace-with-your-openai-api-key
OPENAI_MODEL=gpt-5
CONTENT_ADMIN_CODE=change-this-before-public-sharing
CONTENT_DAILY_AI_LIMIT=20
CONTENT_USER_DAILY_AI_LIMIT=3
```

Never commit `.env`.

## Netlify Deploy

This project is ready for Netlify.

1. Push this repository to GitHub.
2. In Netlify, choose `Add new site` -> `Import an existing project`.
3. Select the GitHub repository.
4. Leave build command empty.
5. Set publish directory to `.`.
6. Add the environment variables from `.env.example` in Netlify site settings.

The API routes are configured in `netlify.toml`.

## Validation

```powershell
npm.cmd run check
npm.cmd test
npm.cmd run package:netlify
```

`npm.cmd run package:netlify` creates `netlify-deploy-package.zip` for manual Netlify Drop use. The ZIP is ignored by git.

## Security Notes

- OpenAI API keys must stay in `.env` or Netlify environment variables.
- The browser sends only content input, client id, and date.
- Generated text is a draft. Users should fact-check claims before publishing.
- Search rankings, citations, revenue, and traffic are never guaranteed.

## Project Structure

```text
.
├── index.html
├── script.js
├── styles.css
├── server.js
├── lib/app-api.js
├── netlify/functions/
├── content-system/scripts/
├── netlify.toml
└── package.json
```

## License

MIT
