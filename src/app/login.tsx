import { useRef, useState } from 'react';
import { Redirect } from 'expo-router';


import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
    usarAutenticacao,
} from '../contextos/ContextoAutenticacao';

export default function TelaLogin() {
    const { usuario, primeiroAcesso, entrar, cadastrar } = usarAutenticacao();

    const [nome, definirNome] = useState('');
    const [login, definirLogin] = useState('');
    const [senha, definirSenha] = useState('');
    const [confirmacao, definirConfirmacao] = useState('');
    const [erro, definirErro] = useState('');
    const [processando, definirProcessando] = useState(false);

    const processamentoAtivo = useRef(false);

    async function enviarFormulario() {
        if (processamentoAtivo.current) return;

        processamentoAtivo.current = true;
        definirErro('');
        definirProcessando(true);

        try {
            if (primeiroAcesso) {
                if (senha !== confirmacao) {
                    throw new Error('As senhas não coincidem.');
                }

                await cadastrar(nome, login, senha);
            } else {
                await entrar(login, senha);
            }

            definirSenha('');
            definirConfirmacao('');

        } catch (erro) {
            definirErro(
                erro instanceof Error
                    ? erro.message
                    : 'Não foi possível autenticar.'
            );
        } finally {
            processamentoAtivo.current = false;
            definirProcessando(false);
        }
    }

    if (usuario) {
        return <Redirect href="/" />;
    }

    return (
        <SafeAreaView style={estilos.container}>
            <ScrollView
                contentContainerStyle={estilos.conteudo}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={estilos.marca}>Fast Box: gerenciamento de caixa rápido</Text>

                <Text style={estilos.titulo}>
                    {primeiroAcesso ? 'Configuração inicial' : 'Entrar'}
                </Text>

                <Text style={estilos.subtitulo}>
                    {primeiroAcesso
                        ? 'Cadastre o administrador do sistema.'
                        : 'Acesse sua conta.'}
                </Text>

                <View style={estilos.formulario}>
                    {primeiroAcesso && (
                        <TextInput
                            style={estilos.campo}
                            placeholder="Nome completo"
                            placeholderTextColor="#8E8E93"
                            accessibilityLabel="Nome completo"
                            value={nome}
                            onChangeText={definirNome}
                            editable={!processando}
                        />
                    )}

                    <TextInput
                        style={estilos.campo}
                        placeholder="Usuário"
                        placeholderTextColor="#8E8E93"
                        accessibilityLabel="Usuário"
                        value={login}
                        onChangeText={definirLogin}
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!processando}
                    />

                    <TextInput
                        style={estilos.campo}
                        placeholder="Senha"
                        placeholderTextColor="#8E8E93"
                        accessibilityLabel="Senha"
                        value={senha}
                        onChangeText={definirSenha}
                        secureTextEntry
                        maxLength={128}
                        editable={!processando}
                    />

                    {primeiroAcesso && (
                        <>
                            <TextInput
                                style={estilos.campo}
                                placeholder="Confirmar senha"
                                placeholderTextColor="#8E8E93"
                                accessibilityLabel="Confirmar senha"
                                value={confirmacao}
                                onChangeText={definirConfirmacao}
                                secureTextEntry
                                maxLength={128}
                                editable={!processando}
                            />

                            <Text style={estilos.subtitulo}>
                                A senha deve possuir pelo menos 15 caracteres.
                            </Text>
                        </>
                    )}

                    {!!erro && (
                        <Text
                            style={estilos.erro}
                            accessibilityLiveRegion="polite"
                        >
                            {erro}
                        </Text>
                    )}

                    <Pressable
                        style={[
                            estilos.botao,
                            processando && estilos.desabilitado,
                        ]}
                        onPress={enviarFormulario}
                        disabled={processando}
                    >
                        {processando ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={estilos.textoBotao}>
                                {primeiroAcesso ? 'Criar administrador' : 'Entrar'}
                            </Text>
                        )}
                    </Pressable>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const estilos = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    conteudo: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    marca: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#087F5B',
        marginBottom: 32,
    },
    titulo: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#17212B',
    },
    subtitulo: {
        color: '#64748B',
        marginTop: 8,
    },
    formulario: {
        gap: 16,
        marginTop: 24,
    },
    campo: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 10,
        padding: 16,
        color: '#0a0a0a',
    },
    botao: {
        backgroundColor: '#087F5B',
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
    },
    textoBotao: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 16,
    },
    erro: {
        color: '#B91C1C',
    },
    desabilitado: {
        opacity: 0.6,
    },
});