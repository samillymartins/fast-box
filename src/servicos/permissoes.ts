import type { SQLiteDatabase } from "expo-sqlite";
import type { Usuario } from "../tipos/usuario";
import { buscarUsuarioPorId } from "../repositorios/usuarios";

export async function exigirAdministrador(
  banco: SQLiteDatabase,
  usuario: Usuario | null,
): Promise<void> {
  if (!usuario) {
    throw new Error("Usuário não autenticado.");
  }

  const registro = await buscarUsuarioPorId(banco, usuario.id);

  if (registro?.perfil !== "administrador" || registro.ativo !== 1) {
    throw new Error("Acesso não autorizado.");
  }
}
