import {
    createContext,
    useContext,
    useEffect,
    useState,
    type PropsWithChildren,
} from 'react';

import { ActivityIndicator, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';

import type { Usuario } from '../tipos/usuario';

import {
    autenticarUsuario,
    cadastrarPrimeiroAdministrador,
    precisaCadastrarAdministrador,
} from '../servicos/autenticacao';

interface DadosAutenticacao {
    usuario: Usuario | null;
    primeiroAcesso: boolean;
    ehAdministrador: boolean;
    entrar: (login: string, senha: string) => Promise<void>;
    cadastrar: (
        nome: string,
        login: string,
        senha: string
    ) => Promise<void>;
    sair: () => void;
}

const ContextoAutenticacao =
    createContext<DadosAutenticacao | null>(null);

export function ProvedorAutenticacao({
    children,
}: PropsWithChildren) {
    const banco = useSQLiteContext();

    const [usuario, definirUsuario] = useState<Usuario | null>(null);

    const [primeiroAcesso, definirPrimeiroAcesso] =
        useState<boolean | null>(null);

    const [erro, definirErro] = useState(false);

    useEffect(() => {
        let ativo = true;

        precisaCadastrarAdministrador(banco)
            .then(resultado => {
                if (ativo) definirPrimeiroAcesso(resultado);
            })
            .catch(() => {
                if (ativo) definirErro(true);
            });

        return () => {
            ativo = false;
        };
    }, [banco]);

    async function entrar(login: string, senha: string) {
        const usuarioAutenticado = await autenticarUsuario(
            banco,
            login,
            senha
        );

        definirUsuario(usuarioAutenticado);
    }

    async function cadastrar(
        nome: string,
        login: string,
        senha: string
    ) {
        const novoUsuario = await cadastrarPrimeiroAdministrador(
            banco,
            nome,
            login,
            senha
        );

        definirPrimeiroAcesso(false);
        definirUsuario(novoUsuario);
    }

    function sair() {
        definirUsuario(null);
    }

    if (primeiroAcesso === null) {
        return (
            <View style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
            }}>
                {erro ? (
                    <Text>Erro ao inicializar a autenticação. Reinicie o aplicativo.</Text>
                ) : (
                    <ActivityIndicator size="large" />
                )}
            </View>
        );
    }

    return (
        <ContextoAutenticacao.Provider
            value={{
                usuario,
                primeiroAcesso,
                ehAdministrador: usuario?.perfil === 'administrador',
                entrar,
                cadastrar,
                sair,
            }}
        >
            {children}
        </ContextoAutenticacao.Provider>
    );
}

export function usarAutenticacao(): DadosAutenticacao {
    const contexto = useContext(ContextoAutenticacao);

    if (!contexto) {
        throw new Error('Contexto de autenticação indisponível.');
    }

    return contexto;
}