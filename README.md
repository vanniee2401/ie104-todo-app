# Todo App

Bài thực hành CI/CD với GitHub Actions, Vercel và Firebase (IE104). Ứng dụng quản lý công việc viết bằng Vite + React, lưu dữ liệu trong localStorage của trình duyệt.

Cần Node.js 24.15 trở lên (dòng 24 LTS).

```bash
npm ci
npm run dev        # chạy trên máy
npm test           # unit test và test giao diện (Vitest)
npx playwright install chromium
npm run test:e2e   # test E2E trên trình duyệt thật (Playwright)
```

Báo cáo: [docs/BAO_CAO.md](docs/BAO_CAO.md)
