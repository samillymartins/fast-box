import type { SQLiteDatabase } from "expo-sqlite";

export async function inicializarBanco(banco: SQLiteDatabase): Promise<void> {
  await banco.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
  `);

  const resultado = await banco.getFirstAsync<{
    user_version: number;
  }>("PRAGMA user_version");

  const versaoAtual = resultado?.user_version ?? 0;

  if (versaoAtual === 0) {
    await banco.withTransactionAsync(async () => {
      await banco.execAsync(`
        CREATE TABLE IF NOT EXISTS usuarios (
          id TEXT PRIMARY KEY NOT NULL,
          nome TEXT NOT NULL,
          login TEXT NOT NULL COLLATE NOCASE UNIQUE,
          senha_hash TEXT NOT NULL,
          perfil TEXT NOT NULL CHECK (
            perfil IN ('administrador', 'operador')
          ),
          ativo INTEGER NOT NULL DEFAULT 1,
          criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );

        PRAGMA user_version = 1;
      `);
    });
  }

  if (__DEV__) {
    console.log("Banco de dados inicializado com sucesso.");
  }
}
