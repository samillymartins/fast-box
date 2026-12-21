import { randomUUID } from "expo-crypto";
import type { SQLiteDatabase } from "expo-sqlite";
import type { Usuario } from "../tipos/usuario";

import {
  listarUsuarios,
  inserirOperador,
  alterarAtividadeOperador,
} from "../repositorios/usuarios";

import { gerarHashSenha } from "../utilitarios/senhas";
import { validarDadosUsuario } from "../utilitarios/validarUsuario";
import { exigirAdministrador } from "./permissoes";

export async function consultarUsuarios(
  banco: SQLiteDatabase,
  administrador: Usuario | null,
) {
  await exigirAdministrador(banco, administrador);

  return listarUsuarios(banco);
}

export async function cadastrarOperador(
  banco: SQLiteDatabase,
  administrador: Usuario | null,
  nome: string,
  login: string,
  senha: string,
): Promise<void> {
  await exigirAdministrador(banco, administrador);

  const dados = validarDadosUsuario(nome, login, senha);

  const cadastrado = await inserirOperador(banco, {
    id: randomUUID(),
    nome: dados.nome,
    login: dados.login,
    perfil: "operador",
    senha_hash: await gerarHashSenha(senha),
  });

  if (!cadastrado) {
    throw new Error("Este login já está cadastrado.");
  }
}

export async function definirAtividadeOperador(
  banco: SQLiteDatabase,
  administrador: Usuario | null,
  id: string,
  ativo: boolean,
): Promise<void> {
  await exigirAdministrador(banco, administrador);

  const atualizado = await alterarAtividadeOperador(banco, id, ativo);

  if (!atualizado) {
    throw new Error("Operador não encontrado.");
  }
}
