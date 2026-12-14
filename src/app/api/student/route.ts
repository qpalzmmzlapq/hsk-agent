import { NextRequest, NextResponse } from "next/server";
import { getState, updateState, recordExercise, markLessonCompleted } from "@/lib/student-state";

export async function GET() {
  return NextResponse.json(getState());
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (body.exercise) {
    recordExercise(body.exercise.topic, body.exercise.correct);
  }
  if (body.lesson_completed) {
    markLessonCompleted(body.lesson_completed);
  }
  if (body.patch) {
    updateState(body.patch);
  }
  return NextResponse.json(getState());
}