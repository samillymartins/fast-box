import type { SQLiteDatabase } from "expo-sqlite";
import type { UsuarioComSenha, UsuarioListado } from "../tipos/usuario";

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

export async function listarUsuarios(
  banco: SQLiteDatabase,
): Promise<UsuarioListado[]> {
  return banco.getAllAsync<UsuarioListado>(`
    SELECT id, nome, login, perfil, ativo
    FROM usuarios
    ORDER BY nome
  `);
}

export async function buscarUsuarioPorId(
  banco: SQLiteDatabase,
  id: string,
): Promise<UsuarioListado | null> {
  return banco.getFirstAsync<UsuarioListado>(
    `SELECT id, nome, login, perfil, ativo
     FROM usuarios WHERE id = ?`,
    id,
  );
}

export async function inserirOperador(
  banco: SQLiteDatabase,
  usuario: UsuarioComSenha,
): Promise<boolean> {
  const resultado = await banco.runAsync(
    `INSERT INTO usuarios (
      id, nome, login, senha_hash, perfil
    )
    VALUES (?, ?, ?, ?, 'operador')
    ON CONFLICT(login) DO NOTHING`,
    usuario.id,
    usuario.nome,
    usuario.login,
    usuario.senha_hash,
  );

  return resultado.changes === 1;
}

export async function alterarAtividadeOperador(
  banco: SQLiteDatabase,
  id: string,
  ativo: boolean,
): Promise<boolean> {
  const resultado = await banco.runAsync(
    `UPDATE usuarios
     SET ativo = ?
     WHERE id = ? AND perfil = 'operador'`,
    ativo ? 1 : 0,
    id,
  );

  return resultado.changes === 1;
}

