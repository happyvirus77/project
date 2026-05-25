# Taskflow TODO 프로젝트 관리 앱

React, Vite, Supabase로 만든 팀 TODO 관리 앱입니다.

## 환경변수 설정

`.env.example`을 참고해 프로젝트 루트에 `.env` 파일을 만들고 아래 값을 설정하세요.

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
```

Supabase Dashboard의 `Project Settings > API`에서 URL과 anon/publishable key를 확인할 수 있습니다.

## Supabase 테이블 생성

Supabase Dashboard의 `SQL Editor`에서 `supabase-schema.sql`을 실행하세요.

이미 `project_members` 테이블 오류만 해결하면 되는 경우에는 `supabase-project-members-fix.sql`만 실행해도 됩니다.

## 실행

```bash
npm install
npm run dev
```

## 빌드

```bash
npm run build
```

GitHub Pages용 경로로 빌드하려면:

```bash
GITHUB_PAGES=true npm run build
```

Windows PowerShell에서는:

```powershell
$env:GITHUB_PAGES='true'; npm run build
```
