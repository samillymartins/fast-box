import { Stack } from 'expo-router';


import { SQLiteProvider } from 'expo-sqlite';
import { inicializarBanco } from '../banco/inicializarBanco';

import {
  ProvedorAutenticacao,
} from '../contextos/ContextoAutenticacao';

function NavegacaoPrincipal() {


  return (
    <Stack screenOptions={{ headerShown: false }}>


      <Stack.Screen name="login" />



      <Stack.Screen name="(interno)" />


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
