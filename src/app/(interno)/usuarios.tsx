import { useCallback, useEffect, useRef, useState } from 'react';

import {
  Button,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useSQLiteContext } from 'expo-sqlite';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { usarAutenticacao } from '../../contextos/ContextoAutenticacao';
import type { UsuarioListado } from '../../tipos/usuario';

import {
  consultarUsuarios,
  cadastrarOperador,
  definirAtividadeOperador,
} from '../../servicos/usuarios';

export default function TelaUsuarios() {
  const banco = useSQLiteContext();
  const router = useRouter();
  const { usuario } = usarAutenticacao();

  const [usuarios, definirUsuarios] = useState<UsuarioListado[]>([]);
  const [nome, definirNome] = useState('');
  const [login, definirLogin] = useState('');
  const [senha, definirSenha] = useState('');
  const [confirmacao, definirConfirmacao] = useState('');
  const [erro, definirErro] = useState('');
  const [ocupado, definirOcupado] = useState(false);

  const executando = useRef(false);

  const carregarUsuarios = useCallback(async () => {
    const registros = await consultarUsuarios(banco, usuario);
    definirUsuarios(registros);
  }, [banco, usuario]);

  useEffect(() => {
    carregarUsuarios().catch(() => {
      definirErro('Não foi possível carregar os usuários.');
    });
  }, [carregarUsuarios]);

  async function executarAcao(
    acao: () => Promise<void>
  ) {
    if (executando.current) return;

    executando.current = true;
    definirOcupado(true);
    definirErro('');

    try {
      await acao();
      await carregarUsuarios();
    } catch (erro) {
      definirErro(
        erro instanceof Error
          ? erro.message
          : 'Não foi possível concluir a operação.'
      );
    } finally {
      executando.current = false;
      definirOcupado(false);
    }
  }

  function salvarOperador() {
    return executarAcao(async () => {
      if (senha !== confirmacao) {
        throw new Error('As senhas não coincidem.');
      }

      await cadastrarOperador(
        banco, usuario, nome, login, senha
      );

      definirNome('');
      definirLogin('');
      definirSenha('');
      definirConfirmacao('');
    });
  }

  return (
    <SafeAreaView style={estilos.container}>
      <ScrollView
        contentContainerStyle={estilos.conteudo}
        keyboardShouldPersistTaps="handled"
      >
        <Button title="Voltar" onPress={() => router.back()} />

        <Text style={estilos.titulo}>Usuários</Text>

        <Text style={estilos.subtitulo}>Novo operador</Text>

        <TextInput
          style={estilos.campo}
          placeholder="Nome completo"
          value={nome}
          onChangeText={definirNome}
          editable={!ocupado}
        />

        <TextInput
          style={estilos.campo}
          placeholder="Login"
          autoCapitalize="none"
          autoCorrect={false}
          value={login}
          onChangeText={definirLogin}
          editable={!ocupado}
        />

        <TextInput
          style={estilos.campo}
          placeholder="Senha"
          placeholderTextColor="#9CA3AF"
          secureTextEntry
          maxLength={128}
          value={senha}
          onChangeText={definirSenha}
          editable={!ocupado}
        />

        <TextInput
          style={estilos.campo}
          placeholder="Confirmar senha"
          placeholderTextColor="#9CA3AF"
          secureTextEntry
          maxLength={128}
          value={confirmacao}
          onChangeText={definirConfirmacao}
          editable={!ocupado}
        />

        {!!erro && (
          <Text style={estilos.erro}>{erro}</Text>
        )}

        <Button
          title={ocupado ? 'Processando...' : 'Cadastrar operador'}
          onPress={salvarOperador}
          disabled={ocupado}
          color="#087F5B"
        />

        <Text style={estilos.subtitulo}>Usuários cadastrados</Text>

        {usuarios.map(item => (
          <View key={item.id} style={estilos.cartao}>
            <Text style={estilos.nome}>{item.nome}</Text>
            <Text>{item.login} — {item.perfil}</Text>
            <Text>{item.ativo ? 'Ativo' : 'Inativo'}</Text>

            {item.perfil === 'operador' && (
              <Button
                title={item.ativo ? 'Desativar' : 'Ativar'}
                disabled={ocupado}
                onPress={() =>
                  executarAcao(() =>
                    definirAtividadeOperador(
                      banco,
                      usuario,
                      item.id,
                      item.ativo === 0
                    )
                  )
                }
              />
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  conteudo: {
    padding: 24,
    gap: 12,
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 12,
  },
  campo: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 14,
  },
  cartao: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 10,
    gap: 8,
  },
  nome: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  erro: {
    color: '#B91C1C',
  },
});