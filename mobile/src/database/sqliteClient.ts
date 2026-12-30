import * as SQLite from 'expo-sqlite';

export type LocalSQLiteDatabase = SQLite.SQLiteDatabase;

export function openLocalSqliteDatabase(name: string): Promise<LocalSQLiteDatabase | null> {
  return SQLite.openDatabaseAsync(name);
}
