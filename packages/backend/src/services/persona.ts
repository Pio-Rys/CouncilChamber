import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../db/index';
import type { Persona, CreatePersonaInput, UpdatePersonaInput } from '@ai-council/shared';

interface PersonaRow {
  id: string;
  name: string;
  role: string;
  system_prompt: string;
  model: string;
  temperature: number;
  created_at: string;
  updated_at: string;
}

function rowToPersona(row: PersonaRow): Persona {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    systemPrompt: row.system_prompt,
    model: row.model as any,
    temperature: row.temperature,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getAllPersonas(): Persona[] {
  const db = getDatabase();
  const rows = db.prepare('SELECT * FROM personas ORDER BY created_at DESC').all() as PersonaRow[];
  return rows.map(rowToPersona);
}

export function getPersonaById(id: string): Persona | null {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM personas WHERE id = ?').get(id) as PersonaRow | undefined;
  return row ? rowToPersona(row) : null;
}

export function createPersona(input: CreatePersonaInput): Persona {
  const db = getDatabase();
  const id = uuidv4();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO personas (id, name, role, system_prompt, model, temperature, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, input.name, input.role, input.systemPrompt, input.model, input.temperature, now, now);

  return getPersonaById(id)!;
}

export function updatePersona(id: string, input: UpdatePersonaInput): Persona | null {
  const db = getDatabase();
  const existing = getPersonaById(id);

  if (!existing) {
    return null;
  }

  const updates: string[] = [];
  const values: any[] = [];

  if (input.name !== undefined) {
    updates.push('name = ?');
    values.push(input.name);
  }
  if (input.role !== undefined) {
    updates.push('role = ?');
    values.push(input.role);
  }
  if (input.systemPrompt !== undefined) {
    updates.push('system_prompt = ?');
    values.push(input.systemPrompt);
  }
  if (input.model !== undefined) {
    updates.push('model = ?');
    values.push(input.model);
  }
  if (input.temperature !== undefined) {
    updates.push('temperature = ?');
    values.push(input.temperature);
  }

  if (updates.length === 0) {
    return existing;
  }

  updates.push('updated_at = ?');
  values.push(new Date().toISOString());
  values.push(id);

  db.prepare(`
    UPDATE personas SET ${updates.join(', ')} WHERE id = ?
  `).run(...values);

  return getPersonaById(id);
}

export function deletePersona(id: string): boolean {
  const db = getDatabase();
  const result = db.prepare('DELETE FROM personas WHERE id = ?').run(id);
  return result.changes > 0;
}
