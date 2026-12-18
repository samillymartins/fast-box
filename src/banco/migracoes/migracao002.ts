import type { SQLiteDatabase } from "expo-sqlite";

export async function migracao002(banco: SQLiteDatabase): Promise<void> {
  await banco.execAsync(`
    CREATE TABLE IF NOT EXISTS produtos (
      id TEXT PRIMARY KEY NOT NULL,
      nome TEXT NOT NULL,
      codigo_barras TEXT UNIQUE,
      categoria TEXT,
      preco_centavos INTEGER NOT NULL CHECK (preco_centavos >= 0),
      estoque INTEGER NOT NULL DEFAULT 0 CHECK (estoque >= 0),
      ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
      criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      atualizado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
}
