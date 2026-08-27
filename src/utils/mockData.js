/**
 * Mock data for frontend development.
 * Replace with real API responses once the backend is connected.
 */

export const MOCK_USERS = [
  {
    id: 1,
    email: 'admin@exam.online',
    password: 'admin123',
    role: 'ADMIN',
    status: 'active',
    firstName: 'Admin',
    lastName: 'Système',
  },
  {
    id: 2,
    email: 'jean@gmail.com',
    password: 'etudiant123',
    role: 'STUDENT',
    status: 'active',
    firstName: 'Jean',
    lastName: 'Rakoto',
  },
  {
    id: 3,
    email: 'paul@gmail.com',
    password: 'etudiant123',
    role: 'STUDENT',
    status: 'active',
    firstName: 'Paul',
    lastName: 'Rabe',
  },
  {
    id: 4,
    email: 'marie@gmail.com',
    password: 'etudiant123',
    role: 'STUDENT',
    status: 'disabled',
    firstName: 'Marie',
    lastName: 'Rasoa',
  },
]

export let MOCK_STUDENTS = [
  {
    id: 2,
    email: 'jean@gmail.com',
    firstName: 'Jean',
    lastName: 'Rakoto',
    status: 'active',
    createdAt: '2026-01-10',
  },
  {
    id: 3,
    email: 'paul@gmail.com',
    firstName: 'Paul',
    lastName: 'Rabe',
    status: 'active',
    createdAt: '2026-01-12',
  },
  {
    id: 4,
    email: 'marie@gmail.com',
    firstName: 'Marie',
    lastName: 'Rasoa',
    status: 'disabled',
    createdAt: '2026-02-01',
  },
]

export let MOCK_COURSES = [
  {
    id: 1,
    name: 'WEB2',
    description: 'Développement web côté client et serveur avec React et Node.js',
  },
  {
    id: 2,
    name: 'PROG2',
    description: 'Programmation orientée objet avancée',
  },
  {
    id: 3,
    name: 'THÉORIE P2',
    description: 'Théorie de la programmation – concepts fondamentaux',
  },
]

export let MOCK_EXAMS = [
  {
    id: 1,
    name: 'Examen Java',
    courseId: 2,
    courseName: 'PROG2',
    startDate: '2026-09-01T08:00:00',
    endDate: '2026-09-05T23:59:00',
    hasAttempts: true,
  },
  {
    id: 2,
    name: 'Examen React',
    courseId: 1,
    courseName: 'WEB2',
    startDate: '2026-08-20T08:00:00',
    endDate: '2026-08-30T23:59:00',
    hasAttempts: false,
  },
  {
    id: 3,
    name: 'QCM Théorie',
    courseId: 3,
    courseName: 'THÉORIE P2',
    startDate: '2026-09-10T08:00:00',
    endDate: '2026-09-15T23:59:00',
    hasAttempts: false,
  },
]

export let MOCK_QUESTIONS = {
  1: [
    {
      id: 1,
      examId: 1,
      statement: 'Quelle est la capitale de Madagascar ?',
      points: 2,
      choices: [
        { id: 1, text: 'Antananarivo', isCorrect: true },
        { id: 2, text: 'Paris', isCorrect: false },
        { id: 3, text: 'Londres', isCorrect: false },
        { id: 4, text: 'Tokyo', isCorrect: false },
      ],
    },
    {
      id: 2,
      examId: 1,
      statement: "Qu'est-ce que Java ?",
      points: 3,
      choices: [
        { id: 5, text: 'Un langage de programmation', isCorrect: true },
        { id: 6, text: 'Une base de données', isCorrect: false },
        { id: 7, text: "Un système d'exploitation", isCorrect: false },
        { id: 8, text: 'Un navigateur', isCorrect: false },
      ],
    },
    {
      id: 3,
      examId: 1,
      statement: 'Quel mot-clé permet d\'hériter d\'une classe en Java ?',
      points: 2,
      choices: [
        { id: 9, text: 'implements', isCorrect: false },
        { id: 10, text: 'extends', isCorrect: true },
        { id: 11, text: 'inherits', isCorrect: false },
        { id: 12, text: 'super', isCorrect: false },
      ],
    },
  ],
  2: [
    {
      id: 10,
      examId: 2,
      statement: 'Quel hook React permet de gérer un état local ?',
      points: 2,
      choices: [
        { id: 20, text: 'useEffect', isCorrect: false },
        { id: 21, text: 'useState', isCorrect: true },
        { id: 22, text: 'useContext', isCorrect: false },
        { id: 23, text: 'useMemo', isCorrect: false },
      ],
    },
    {
      id: 11,
      examId: 2,
      statement: 'React est une bibliothèque développée par :',
      points: 1,
      choices: [
        { id: 24, text: 'Google', isCorrect: false },
        { id: 25, text: 'Facebook / Meta', isCorrect: true },
        { id: 26, text: 'Microsoft', isCorrect: false },
        { id: 27, text: 'Amazon', isCorrect: false },
      ],
    },
  ],
  3: [],
}

export let MOCK_RESULTS = [
  {
    id: 1,
    studentId: 2,
    studentName: 'Jean Rakoto',
    examId: 1,
    examName: 'Examen Java',
    score: 16,
    maxScore: 20,
    submittedAt: '2026-09-01T14:30:00',
    details: [
      { questionId: 1, choiceId: 1, correct: true, points: 2 },
      { questionId: 2, choiceId: 5, correct: true, points: 3 },
      { questionId: 3, choiceId: 10, correct: true, points: 2 },
    ],
  },
  {
    id: 2,
    studentId: 3,
    studentName: 'Paul Rabe',
    examId: 1,
    examName: 'Examen Java',
    score: 12,
    maxScore: 20,
    submittedAt: '2026-09-01T16:00:00',
    details: [
      { questionId: 1, choiceId: 1, correct: true, points: 2 },
      { questionId: 2, choiceId: 6, correct: false, points: 0 },
      { questionId: 3, choiceId: 10, correct: true, points: 2 },
    ],
  },
]

export let nextId = {
  student: 5,
  course: 4,
  exam: 4,
  question: 20,
  choice: 30,
  result: 3,
}

export function delay(ms = 300) {
  return new Promise((r) => setTimeout(r, ms))
}
