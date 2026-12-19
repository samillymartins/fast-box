import type { SQLiteDatabase } from "expo-sqlite";
import type { UsuarioComSenha } from "../tipos/usuario";

export async function contarUsuarios(banco: SQLiteDatabase): Promise<number> {
  const resultado = await banco.getFirstAsync<{
    total: number;
  }>("SELECT COUNT(*) AS total FROM usuarios");

  return resultado?.total ?? 0;
}

export async function buscarUsuarioAtivo(
  banco: SQLiteDatabase,
  login: string,
): Promise<UsuarioComSenha | null> {
  return banco.getFirstAsync<UsuarioComSenha>(
    `SELECT id, nome, login, perfil, senha_hash
     FROM usuarios
     WHERE login = ? AND ativo = 1`,
    login,
  );
}

export async function inserirPrimeiroAdministrador(
  banco: SQLiteDatabase,
  usuario: UsuarioComSenha,
): Promise<boolean> {
  const resultado = await banco.runAsync(
    `INSERT INTO usuarios (
      id, nome, login, senha_hash, perfil
    )
    SELECT ?, ?, ?, ?, 'administrador'
    WHERE NOT EXISTS (SELECT 1 FROM usuarios)`,
    usuario.id,
    usuario.nome,
    usuario.login,
    usuario.senha_hash,
  );

  return resultado.changes === 1;
}
