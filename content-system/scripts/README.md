# Scripts

## Create Output Files

```powershell
node content-system/scripts/new-item.mjs threads-draft "codex chrome refund workflow"
node content-system/scripts/new-item.mjs sponsor "musinsa ai ad contest"
node content-system/scripts/new-item.mjs shorts "ai shorts workflow"
node content-system/scripts/new-item.mjs research "korean youth grant"
```

## Build Copy-Ready Prompts

```powershell
node content-system/scripts/make-prompt.mjs daily-threads-research
node content-system/scripts/make-prompt.mjs threads-draft-transform input.md
node content-system/scripts/make-prompt.mjs sponsor-draft guide.md
node content-system/scripts/make-prompt.mjs shorts-package topic.md
node content-system/scripts/make-prompt.mjs weekly-threads-review metrics.md
```

## Naver Blog Package

```powershell
node content-system/scripts/new-item.mjs naver-blog "Manus AI 업무 자동화 후기"
node content-system/scripts/new-blog-pack.mjs "Manus AI 업무 자동화 후기" --source https://example.com
node content-system/scripts/new-blog-pack.mjs "Manus AI 업무 자동화 후기" --source https://example.com --capture
node content-system/scripts/make-prompt.mjs naver-blog
```

The Naver workflow creates local drafts and asset packages only. The user reviews and posts manually.
Use `--capture` only for official/public pages. If capture fails, keep the manual capture instructions in `image-plan.md`.
