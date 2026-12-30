import type { SQLiteDatabase } from 'expo-sqlite';

export type LocalSQLiteDatabase = SQLiteDatabase;

export async function openLocalSqliteDatabase(_name: string): Promise<LocalSQLiteDatabase | null> {
  return null;
}
