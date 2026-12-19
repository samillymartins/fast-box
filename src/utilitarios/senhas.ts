import { getRandomBytesAsync } from "expo-crypto";
import { pbkdf2Async } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, hexToBytes } from "@noble/hashes/utils.js";

const ITERACOES = 600000;
const TAMANHO_HASH = 32;
const TAMANHO_SAL = 16;

async function derivarHash(senha: string, sal: Uint8Array): Promise<string> {
  const hash = await pbkdf2Async(sha256, senha, sal, {
    c: ITERACOES,
    dkLen: TAMANHO_HASH,
  });

  return bytesToHex(hash);
}

export async function gerarHashSenha(senha: string): Promise<string> {
  const sal = await getRandomBytesAsync(TAMANHO_SAL);
  const hash = await derivarHash(senha, sal);

  return `v1$${bytesToHex(sal)}$${hash}`;
}

export async function verificarSenha(
  senha: string,
  senhaHash: string,
): Promise<boolean> {
  const [versao, sal, hash] = senhaHash.split("$");

  if (
    versao !== "v1" ||
    !sal ||
    !hash ||
    !/^[a-f0-9]{32}$/.test(sal) ||
    !/^[a-f0-9]{64}$/.test(hash) ||
    senha.length > 128
  ) {
    return false;
  }

  const hashCalculado = await derivarHash(senha, hexToBytes(sal));

  let diferenca = 0;

  for (let indice = 0; indice < hash.length; indice++) {
    diferenca |= hash.charCodeAt(indice) ^ hashCalculado.charCodeAt(indice);
  }

  return diferenca === 0;
}
