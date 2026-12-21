import { Text, Button, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useRouter } from 'expo-router';

import {
    usarAutenticacao,
} from '../../contextos/ContextoAutenticacao';

export default function TelaInicial() {
    const { usuario, ehAdministrador, sair } = usarAutenticacao();
    const router = useRouter();

    return (
        <SafeAreaView style={estilos.container}>
            <Text style={estilos.titulo}>Fast Box</Text>

            <Text>Olá, {usuario?.nome}</Text>

            <Text>
                Perfil: {ehAdministrador ? 'Administrador' : 'Operador'}
            </Text>
            {ehAdministrador && (
                <Button
                    title="Gerenciar usuários"
                    onPress={() => router.push('/usuarios')}
                />
            )}
            <Button title="Sair" onPress={sair} />
        </SafeAreaView>
    );
}

const estilos = StyleSheet.create({
    container: {
        flex: 1,
        padding: 24,
        gap: 16,
    },
    titulo: {
        fontSize: 28,
        fontWeight: 'bold',
    },
});