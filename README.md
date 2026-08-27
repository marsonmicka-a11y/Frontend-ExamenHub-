# Exam Online — Frontend

Application React (Vite) de gestion d'examens en ligne (QCM).

## Technologies

- React 18 + Vite
- JavaScript (pas de TypeScript)
- React Router DOM
- Bootstrap 5
- `fetch()` pour les appels API

## Installation

```bash
cd frontend
npm install
npm run dev
```

L'application démarre sur [http://localhost:5173](http://localhost:5173).

## Comptes de démonstration

| Rôle     | Email               | Mot de passe  |
|----------|---------------------|---------------|
| Admin    | admin@exam.online   | admin123      |
| Étudiant | jean@gmail.com      | etudiant123   |
| Étudiant | paul@gmail.com      | etudiant123   |

## Structure

```
frontend/
├── public/
├── src/
│   ├── assets/css/custom.css
│   ├── components/   (Navbar, Sidebar, ProtectedRoute, Loading, AlertMessage)
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── admin/    (Dashboard, Students, Courses, Exams, Questions, Results)
│   │   └── student/  (Exams, TakeExam, Result, History)
│   ├── services/     (api, auth, student, course, exam, question, result)
│   ├── routes/AppRoutes.jsx
│   ├── utils/mockData.js
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Mode mock

Pour l'instant le frontend utilise des **données mockées** (dans `src/utils/mockData.js`).  
Les services (`src/services/*`) appellent les mocks et contiennent le code API commenté, prêt à être branché sur le backend Express.

Quand le backend sera disponible :

1. Définir `VITE_API_URL` (ou laisser le proxy Vite vers `http://localhost:3000`).
2. Dans chaque service, retirer la branche mock et activer l'appel `apiFetch(...)`.

## Routes

**Public**
- `/login`

**Admin** (rôle `ADMIN`)
- `/admin/dashboard`
- `/admin/students`
- `/admin/courses`
- `/admin/exams`
- `/admin/exams/:id/questions`
- `/admin/exams/:id/results`

**Étudiant** (rôle `STUDENT`)
- `/student/exams`
- `/student/exams/:id` (passage de l'examen)
- `/student/exams/:id/result`
- `/student/history`

## Proxy API

`vite.config.js` proxy `/api` → `http://localhost:3000` pour faciliter le développement avec le backend.
