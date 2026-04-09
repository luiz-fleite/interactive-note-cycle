# Ciclo Interativo de Notas Musicais – App Desktop

Aplicação Electron que empacota o ciclo interativo de notas musicais e gera um executável `.exe` para Windows.

## Pré-requisitos

- [Node.js](https://nodejs.org/) 18 ou superior
- Yarn ou npm (instruções abaixo usam `npm`)
- Para gerar o instalador `.exe` a partir do Linux ou macOS é necessário ter o [Wine](https://www.winehq.org/) instalado. Alternativamente, execute os comandos diretamente em um Windows (recomendado para evitar problemas de cross-compilation).

## Instalação

```bash
cd interactive-note-cycle-electron
npm install
```

## Executar em modo desenvolvimento

```bash
npm start
```

## Gerar o instalador `.exe`

```bash
npm run dist
```

- O Electron Builder criará o executável em `dist/`. Procure pelo arquivo `Ciclo de Notas Setup <versão>.exe` (instalador) ou pelo diretório `dist/win-unpacked` (aplicação portátil sem instalador).
- Copie o `.exe` ou a pasta `win-unpacked` para o computador Windows do seu amigo.

## Personalização

- Edite os arquivos em `src/` (`app.js`, `index.html`, `style.css`) para alterar lista de notas, frequências, layout ou comportamento.
- Ajuste o array `INTERVAL_LABELS` em `src/app.js` para renomear os intervalos mostrados.
- Atualize `package.json` (seção `build`) caso queira alterar o nome do produto, ícone (`src/icon.ico`) ou configurações do instalador.

## Estrutura de diretórios

```text
interactive-note-cycle-electron/
├── package.json
├── main.js
├── README.md
└── src/
    ├── app.js
    ├── index.html
    ├── style.css
    └── icon.ico (opcional, adicione para personalizar o instalador)
```

## Observações

- Ao rodar pela primeira vez, os navegadores/instalador podem solicitar permissão para playback de áudio.
- Se você rodar via `npm start`, a janela abrirá em modo desenvolvimento. O build gerado por `npm run dist` remove menus e empacota tudo em um único executável.
