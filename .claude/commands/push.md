---
description: Push changed files to GitHub via REST API
---

Push all modified files to GitHub repository `vipinkelembeth/FutureCourse` on `main` branch using the GitHub REST API.

## Steps

1. Read PAT from `C:\Users\vipin.kelembeth\.claude\projects\d--Fun-Project\memory\github-pat.md`
2. Identify all files created or modified in this conversation
3. For each existing file: GET current SHA from GitHub first
4. PUT each file via GitHub Contents API with base64 encoded content
5. Use commit message: $ARGUMENTS (if no argument given, ask user for one)
6. Report which files succeeded and which failed

## Important Rules

- Never skip files — push ALL changed files
- Always fetch fresh SHA before updating (never use cached SHA)
- If a file was deleted locally, also delete it on GitHub
- Use Authorization: Bearer {PAT} header
- API base: https://api.github.com/repos/vipinkelembeth/FutureCourse/contents/

## Usage

/push "your commit message here"
