// In-memory хранилище состояния ученика.
// На Шаге 4 заменим на Postgres + pgvector.

export interface StudentState {
  hsk_level: number;
  streak: number;
  completed_lessons: number[];
  weak_topics: string[];
  accuracy: Record<string, { correct: number; total: number }>;
}

const DEFAULT_STATE: StudentState = {
  hsk_level: 2,
  streak: 4,
  completed_lessons: [],
  weak_topics: [],
  accuracy: {},
};

// В реальном приложении — ключ по user_id. Пока один «ученик».
let state: StudentState = { ...DEFAULT_STATE };

export function getState(): StudentState {
  return state;
}

export function updateState(partial: Partial<StudentState>): StudentState {
  state = { ...state, ...partial };
  return state;
}

export function recordExercise(
  topic: string,
  correct: boolean
): StudentState {
  const acc = { ...state.accuracy };
  const prev = acc[topic] ?? { correct: 0, total: 0 };
  acc[topic] = {
    correct: prev.correct + (correct ? 1 : 0),
    total: prev.total + 1,
  };

  // Пересчёт слабых тем: точность < 60% → weak.
  const weak_topics = Object.entries(acc)
    .filter(([_, v]) => v.total >= 2 && v.correct / v.total < 0.6)
    .map(([k]) => k);

  state = { ...state, accuracy: acc, weak_topics };
  return state;
}

export function markLessonCompleted(lessonId: number): StudentState {
  if (!state.completed_lessons.includes(lessonId)) {
    state = {
      ...state,
      completed_lessons: [...state.completed_lessons, lessonId],
    };
  }
  return state;
}