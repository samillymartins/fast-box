import { randomUUID } from "expo-crypto";
import type { SQLiteDatabase } from "expo-sqlite";
import type { Usuario } from "../tipos/usuario";

import { validarDadosUsuario } from "../utilitarios/validarUsuario";

import {
  contarUsuarios,
  buscarUsuarioAtivo,
  inserirPrimeiroAdministrador,
} from "../repositorios/usuarios";

import { gerarHashSenha, verificarSenha } from "../utilitarios/senhas";

export async function precisaCadastrarAdministrador(
  banco: SQLiteDatabase,
): Promise<boolean> {
  return (await contarUsuarios(banco)) === 0;
}

export async function cadastrarPrimeiroAdministrador(
  banco: SQLiteDatabase,
  nome: string,
  login: string,
  senha: string,
): Promise<Usuario> {
  nome = nome.trim();
  login = login.trim().toLowerCase();

  const dados = validarDadosUsuario(nome, login, senha);

  if (!(await precisaCadastrarAdministrador(banco))) {
    throw new Error("O administrador inicial já foi cadastrado.");
  }

  const usuario: Usuario = {
    id: randomUUID(),
    nome: dados.nome,
    login: dados.login,
    perfil: "administrador",
  };

  const cadastrado = await inserirPrimeiroAdministrador(banco, {
    ...usuario,
    senha_hash: await gerarHashSenha(senha),
  });

  if (!cadastrado) {
    throw new Error("O administrador inicial já foi cadastrado.");
  }

  return usuario;
}

export async function autenticarUsuario(
  banco: SQLiteDatabase,
  login: string,
  senha: string,
): Promise<Usuario> {
  const usuario = await buscarUsuarioAtivo(banco, login.trim().toLowerCase());

  if (!usuario || !(await verificarSenha(senha, usuario.senha_hash))) {
    throw new Error("Login ou senha inválidos.");
  }

  return {
    id: usuario.id,
    nome: usuario.nome,
    login: usuario.login,
    perfil: usuario.perfil,
  };
}

