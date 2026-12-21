export type PerfilUsuario = "administrador" | "operador";

export interface Usuario {
  id: string;
  nome: string;
  login: string;
  perfil: PerfilUsuario;
}

export interface UsuarioComSenha extends Usuario {
  senha_hash: string;
}

export interface UsuarioListado extends Usuario {
  ativo: 0 | 1;
}

