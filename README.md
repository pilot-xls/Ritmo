# Ritmo — Plano de treino PWA

Aplicação estática em português de Portugal para um programa de hipertrofia de 12 semanas, 2 treinos de 45 minutos por semana (casa e exterior).

## Publicar no GitHub Pages

1. Cria um repositório no GitHub (por exemplo, `ritmo-treino`).
2. Extrai o ZIP e coloca **todo o conteúdo** na raiz do repositório, incluindo a pasta `icons`. O ficheiro `index.html` deve ficar na raiz.
3. Faz commit para a branch `main`.
4. No repositório, abre **Settings → Pages → Build and deployment**.
5. Escolhe **Deploy from a branch**, selecciona `main`, `/(root)` e carrega em **Save**.
6. Quando o GitHub disponibilizar o endereço, abre-o no telemóvel. Normalmente é `https://TEU-UTILIZADOR.github.io/ritmo-treino/`.

## Instalar

- Android: abre o endereço no Chrome, depois Menu → Instalar aplicação / Adicionar ao ecrã principal.
- iPhone: abre no Safari, depois Partilhar → Adicionar ao ecrã principal.
- Visita a aplicação online antes de a utilizares offline. Aguarda que a primeira visita termine.

A instalação e a disponibilidade offline requerem HTTPS (ou localhost). Abrir o ficheiro directamente não activa o service worker.

## Utilização

- **Início:** próximo treino e progresso geral.
- **Treino:** escolhe semana e treino A/B, consulta as imagens de início e fim (ou amplia-as), regista cargas/repetições e assinala cada série. Conclui a sessão no fim.
- **Progresso:** calendário de 24 sessões e fases.
- **Mais:** instalação, importação/exportação de dados e informações.
- Os temporizadores funcionam enquanto a aplicação está aberta; podem ser suspensos em segundo plano pelo sistema.

Os dados ficam no armazenamento local do navegador, não são enviados para um servidor. Exporta a cópia regularmente; desinstalar a aplicação ou limpar dados do navegador pode eliminar o registo. O ZIP não contém idade, peso, nome ou outras informações pessoais.

## Teste local

Com Python instalado, na raiz:

```sh
# Inicia um servidor HTTP local para testar o service worker.
python3 -m http.server 8000
```

Abre http://localhost:8000. Não há dependências de compilação.

## Estrutura

- `index.html`: estrutura e metadados.
- `style.css`: estilos responsivos.
- `app.js`: plano, navegação, persistência e temporizador.
- `manifest.webmanifest`: configuração de instalação.
- `sw.js`: cache offline (actualiza o nome CACHE quando alterares os recursos).
- `icons/`: ícones da aplicação.
- `exercicios/`: imagens ilustrativas geradas por IA, disponíveis offline. As fotografias são referências visuais e não substituem a orientação de um profissional.

## Actualização de uma instalação anterior

Substitui os ficheiros no mesmo repositório, mantendo o mesmo endereço. Abre online, aguarda a actualização e fecha/reabre a aplicação. A chave de armazenamento do progresso mantém-se. Exporta uma cópia antes da actualização, por precaução.

O treino é uma proposta para principiantes sem limitações declaradas; adapta a carga e interrompe o exercício se houver dor aguda, tonturas ou mal-estar.

