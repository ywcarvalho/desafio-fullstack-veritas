Desafio Fullstack - Mini Kanban de Tarefas (Veritas)

Estrutura do Projeto

/backend
  ├── main.go
  ├── handlers.go
  └── models.go
/frontend
  ├── public/
  └── src/
      ├── components/
      │   ├── KanbanBoard.js
      │   └── Task.js
      ├── App.css
      ├── App.js
      ├── api.js
      └── index.js
/docs
  └── user-flow.txt
README.md


 Instruções para Rodar o Projeto

Você precisará de dois terminais abertos: um para o backend e outro para o frontend.

1. Backend (Go)

Pré-requisitos: Go (versão 1.18+).

Navegue até a pasta backend:

cd backend


Inicialize o módulo Go (só é necessário na primeira vez):

go mod init backend


Execute o servidor:

go run .


O servidor Go estará rodando na porta http://localhost:8080.

2. Frontend (React)

Pré-requisitos: Node.js (que inclui o npm).

Navegue até a pasta frontend:

cd frontend


Instale as dependências (só é necessário na primeira vez):

npm install


Inicie o servidor de desenvolvimento React:

npm start


A aplicação React abrirá automaticamente no seu navegador em http://localhost:3000.

Decisões Técnicas Tomadas

Backend (Go)

net/http (Biblioteca Padrão): O servidor foi construído usando apenas a biblioteca padrão do Go (net/http) sem depender de frameworks externos (como Gin ou Echo). Isso cumpre o requisito de leveza e simplicidade, além de demonstrar o conhecimento dos pacotes nativos.

Armazenamento em Memória: Conforme solicitado, as tarefas são armazenadas em um mapa (map[string]Task) na memória.

Segurança de Concorrência: Um sync.RWMutex foi utilizado no taskStore para garantir que o acesso ao mapa de tarefas seja seguro (thread-safe), prevenindo race conditions caso múltiplos usuários acessem a API simultaneamente.

Roteamento: O roteamento foi feito com http.ServeMux e uma verificação do r.Method no handler principal (handleTasks). O uso de HandleFunc com o path /tasks/ permite capturar IDs na URL (ex: /tasks/1) para as operações de PUT e DELETE.

CORS: Um middleware manual de CORS foi implementado para permitir requisições do frontend React (http://localhost:3000), atendendo ao requisito.

Frontend (React)

create-react-app (Estrutura): A estrutura é baseada em um projeto React padrão, sem ejectar.

Hooks (useState, useEffect, useCallback): O estado é gerenciado localmente no componente KanbanBoard.js usando hooks. useEffect é usado para a busca inicial de dados, e useCallback otimiza a função de fetch para evitar re-renderizações desnecessárias.

fetch API: A comunicação com o backend é feita usando a fetch API nativa do navegador, encapsulada no arquivo api.js para manter o código organizado.

Gerenciamento de Estado (Local): O estado das tarefas (tasks) é mantido no componente pai (KanbanBoard) e passado como props para os filhos (Task). As funções de manipulação (CRUD) também são definidas no pai e passadas adiante, seguindo o padrão de "elevar o estado".

UI/UX (MVP): Foram implementados feedbacks visuais mínimos para "loading" e "error". A edição é feita "inline" (dentro do próprio card) e a movimentação é feita por botões (< e >), cobrindo o MVP sem a complexidade do drag-and-drop.

Limitações Conhecidas e Melhorias Futuras

Limitações

Persistência de Dados: O armazenamento é volátil. Se o servidor Go for reiniciado, todas as tarefas serão perdidas.

Gerenciamento de Erros: O tratamento de erros no frontend é básico, apenas exibindo a mensagem de erro. Em uma aplicação real, erros de rede ou de validação deveriam ser tratados de forma mais granular.

Não há Otimismo na UI: Quando o usuário cria ou move uma tarefa, o frontend espera a resposta da API antes de atualizar a UI. Isso pode parecer lento.

Melhorias Futuras (Bônus)

(Bônus) Persistência em JSON: Implementar a persistência em arquivo JSON. Isso envolveria carregar o JSON na inicialização do servidor e salvar o estado no disco após cada operação de escrita (POST, PUT, DELETE).

(Bônus) Drag and Drop: Substituir os botões de "mover" por uma biblioteca como react-beautiful-dnd ou dnd-kit para uma experiência de usuário mais fluida.

UI Otimista: Atualizar a UI do React imediatamente (antes da resposta da API) e, em caso de erro, reverter a alteração (rollback).

Modais para Edição: Substituir a edição inline por um modal, permitindo um formulário mais robusto, especialmente para tarefas com muitos campos.

(Bônus) Docker: Criar um docker-compose.yml para orquestrar e rodar ambos os serviços (backend e frontend) com um único comando.