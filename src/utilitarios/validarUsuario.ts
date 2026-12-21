export function validarDadosUsuario(
  nome: string,
  login: string,
  senha: string,
) {
  nome = nome.trim();
  login = login.trim().toLowerCase();

  if (!nome) {
    throw new Error("Informe o nome completo.");
  }

  if (!/^[a-z0-9._-]{3,32}$/.test(login)) {
    throw new Error("Informe um login válido.");
  }

  if (senha.length < 8 || senha.length > 15) {
    throw new Error("A senha deve ter entre 8 e 15 caracteres.");
  }

  return { nome, login };
}
