# Task Manager UI

A modern, responsive task and project management dashboard built with React, TypeScript, Vite, and Material UI.

## Features
- User authentication (login/register)
- Dashboard for managing multiple projects
- Add, edit, and filter tasks within projects
- Task status tracking (pending, in progress, completed)
- Due date selection with calendar
- Search and filter tasks by name/status
- Beautiful, dark-themed UI with custom styles

## Tech Stack
- React
- TypeScript
- Vite
- Material UI
- Day.js (date handling)

## Folder Structure
```
task_manager/
├── public/
├── src/
│   ├── assets/
│   ├── component/
│   │   ├── login-form.tsx
│   │   ├── register-form.tsx
│   │   └── profile-update.tsx
│   ├── pages/
│   │   ├── dashboard.tsx
│   │   ├── login-page.tsx
│   │   └── register-page.tsx
│   ├── service/
│   │   └── api.ts
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   └── main.tsx
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Getting Started
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Start development server:**
   ```bash
   npm run dev
   ```
3. **Open in browser:**
   Visit `http://localhost:5173` (or the port shown in your terminal)

## Scripts
- `npm run dev` — Start development server
- `npm run build` — Build for production
- `npm run preview` — Preview production build

## Customization
- Update theme and styles in `App.css` and component styles
- API endpoints are managed in `src/service/api.ts`

## Environment Variables

Create a `.env` file in the project root and add your backend API URL:

```
API_BASE_UR=https://your-backend-url.com
```

Replace the value with your actual backend URL. The frontend will use this variable to connect to the backend API.

## License
MIT
