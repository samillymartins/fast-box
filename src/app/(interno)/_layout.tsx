import { usarAutenticacao } from '@/contextos/ContextoAutenticacao';
import { Redirect, Stack } from 'expo-router';

export default function LayoutInterno() {
    const { usuario, ehAdministrador } = usarAutenticacao();

    if (!usuario) {
        return <Redirect href="/login" />;
    }

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />

            <Stack.Protected guard={ehAdministrador}>
                <Stack.Screen name="usuarios" />
            </Stack.Protected>
        </Stack >
    );
}
