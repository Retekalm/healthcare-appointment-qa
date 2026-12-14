import Database from 'better-sqlite3';
import path from 'path';

export interface AppointmentRow {
  id: number;
  patient_name: string;
  provider: string;
  date: string;
  time: string;
  reason: string | null;
  status: string;
  created_at: string;
}

/**
 * Read-only database validation helper.
 *
 * Real QA work doesn't stop at the API response — it confirms the system
 * *persisted* the right state. This client runs raw SQL against the same
 * SQLite database the app writes to, so tests can assert on stored rows.
 */
export class DbClient {
  private readonly db: Database.Database;

  constructor(dbPath?: string) {
    const resolved =
      dbPath ||
      process.env.DB_PATH ||
      path.join(__dirname, '..', '..', 'data', 'appointments.db');
    // readonly guards against tests mutating application state directly.
    this.db = new Database(resolved, { readonly: true, fileMustExist: true });
  }

  findById(id: number | string): AppointmentRow | undefined {
    return this.db
      .prepare('SELECT * FROM appointments WHERE id = ?')
      .get(id) as AppointmentRow | undefined;
  }

  findByPatient(patientName: string): AppointmentRow[] {
    return this.db
      .prepare('SELECT * FROM appointments WHERE patient_name = ? ORDER BY id DESC')
      .all(patientName) as AppointmentRow[];
  }

  countByStatus(status: string): number {
    const row = this.db
      .prepare('SELECT COUNT(*) AS n FROM appointments WHERE status = ?')
      .get(status) as { n: number };
    return row.n;
  }

  close(): void {
    this.db.close();
  }
}
