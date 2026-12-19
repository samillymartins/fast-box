import { Stack } from 'expo-router';


import { SQLiteProvider } from 'expo-sqlite';
import { inicializarBanco } from '../banco/inicializarBanco';

import {
  ProvedorAutenticacao,
  usarAutenticacao,
} from '../contextos/ContextoAutenticacao';

function NavegacaoPrincipal() {
  const { usuario } = usarAutenticacao();

  return (
    <Stack screenOptions={{ headerShown: false }}>

      <Stack.Protected guard={usuario === null}>
        <Stack.Screen name="login" />
      </Stack.Protected>

      <Stack.Protected guard={usuario !== null}>
        <Stack.Screen name="(interno)" />
      </Stack.Protected>

    </Stack>
  );
}

export default function LayoutPrincipal() {

  return (
    <SQLiteProvider
      databaseName="fast-box.db"
      onInit={inicializarBanco}
    >
      <ProvedorAutenticacao>
        <NavegacaoPrincipal />
      </ProvedorAutenticacao>

    </SQLiteProvider>
  );
}
