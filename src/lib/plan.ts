import { db } from "./db";
import crypto from "crypto";

export interface PlanSection {
  id: string;
  title: string;
  title_cn: string;
  description: string;
  lessons: string[];
  test_questions: TestQuestion[];
}

export interface TestQuestion {
  id: string;
  question: string;
  options: string[];
  correct: number;
}

export interface Plan {
  sections: PlanSection[];
  total_lessons: number;
  estimated_weeks: number;
}

export function getPlanByUserId(userId: string): Plan | null {
  const row = db
    .prepare("SELECT plan_json FROM plans WHERE user_id = ? ORDER BY created_at DESC LIMIT 1")
    .get(userId) as { plan_json: string } | undefined;
  
  if (!row) return null;
  return JSON.parse(row.plan_json) as Plan;
}

export function savePlan(userId: string, goals: string[], level: string, hsk_level: number | null, plan: Plan): void {
  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO plans (id, user_id, goals, level, hsk_level, plan_json, created_at)
     VALUES (@id, @user_id, @goals, @level, @hsk_level, @plan_json, @created_at)`
  ).run({
    id,
    user_id: userId,
    goals: JSON.stringify(goals),
    level,
    hsk_level,
    plan_json: JSON.stringify(plan),
    created_at: new Date().toISOString(),
  });
}

export function getTestResultsByUserId(userId: string): Array<{
  section_id: string;
  score: number;
  total: number;
  passed: boolean;
  created_at: string;
}> {
  const rows = db
    .prepare(
      `SELECT section_id, score, total, passed, created_at 
       FROM test_results 
       WHERE user_id = ? 
       ORDER BY created_at DESC`
    )
    .all(userId) as Array<{
      section_id: string;
      score: number;
      total: number;
      passed: number;
      created_at: string;
    }>;

  return rows.map((row) => ({
    ...row,
    passed: row.passed === 1,
  }));
}

export function saveTestResult(
  userId: string,
  sectionId: string,
  score: number,
  total: number
): void {
  const id = crypto.randomUUID();
  const passed = score / total >= 0.7 ? 1 : 0;
  db.prepare(
    `INSERT INTO test_results (id, user_id, section_id, score, total, passed, created_at)
     VALUES (@id, @user_id, @section_id, @score, @total, @passed, @created_at)`
  ).run({
    id,
    user_id: userId,
    section_id: sectionId,
    score,
    total,
    passed,
    created_at: new Date().toISOString(),
  });
}