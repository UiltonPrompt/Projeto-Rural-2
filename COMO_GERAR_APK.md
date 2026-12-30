# Como gerar o APK 100% Offline — Sistema Rural de Vendas

O projeto já está preparado com **Capacitor + Android** e com todas as bibliotecas salvas localmente em `public/vendor/` (`tailwind.css`, `sql-wasm.js`, `sql-wasm.wasm` e `lucide.min.js`). Assim, o aplicativo abre e funciona **100% sem internet** no celular.

> **Observação:** Os dados ficam salvos localmente (SQLite/IndexedDB) em cada aparelho. Para levar dados do computador para o celular, use o botão **Backup `.sqlite`** no topo do sistema.

---

## Opção 1 — Gerar o APK na nuvem (sem instalar Android Studio)

1. Exporte/envie esta pasta do projeto para um repositório no **GitHub** (branch `main`).
2. Abra o repositório no GitHub e clique na aba **Actions**.
3. O fluxo **"Gerar APK Android (Offline)"** roda automaticamente (ou clique nele e aperte **Run workflow**).
4. Ao terminar, abra a execução concluída e baixe o arquivo **`sistema-rural-vendas-apk`** em *Artifacts*.
5. Descompacte o `.zip` e instale o arquivo **`app-debug.apk`** no seu celular Android.

---

## Opção 2 — Gerar o APK no seu computador (Android Studio)

Pré-requisitos: **Node.js 20 ou 22 LTS**, **Java 21** e **Android Studio**.

No terminal, dentro da pasta do projeto:

```bash
npm install
npm run android:sync
npm run android:open
```

Quando o Android Studio abrir:
1. Aguarde a sincronização do Gradle terminar.
2. Clique em **Build → Build App Bundle(s) / APK(s) → Build APK(s)** (ou **Generate Signed Bundle / APK** para publicar na loja).
3. O APK será salvo em:
   `android/app/build/outputs/apk/debug/app-debug.apk`

---

## Recursos que usam internet (opcionais)

Mesmo sendo 100% offline para abrir, cadastrar, vender, editar pedidos e gerar/imprimir a NF e o PDF, estas funções continuam disponíveis se o celular estiver com internet:
- Consulta automática de CEP (ViaCEP)
- Transmissão real para a SEFAZ
- Abertura do Gmail e WhatsApp
