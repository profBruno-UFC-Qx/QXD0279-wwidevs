# :package: Entrega Final

## :computer: Como executar o projeto

### Pré-requisitos

- Node.js 22.12 ou superior (ou 20.19 ou superior) e npm.
- Não é necessário instalar um servidor de banco de dados separado: o backend usa SQLite local.

### Backend

Em um terminal, na raiz do repositório:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Edite `backend/.env` e defina um valor próprio e seguro para `JWT_SECRET`. A porta padrão é `3333`.

Para executar em desenvolvimento:

```powershell
npm run dev
```

Para compilar e executar a versão compilada:

```powershell
npm run build
npm start
```

Na inicialização, o TypeORM cria/atualiza as tabelas e o backend cria `database.sqlite` localmente. A rotina de seed cadastra as contas de teste abaixo quando elas ainda não existem.

### Frontend

Em outro terminal, na raiz do repositório:

```powershell
cd frontend
npm install
npm run dev
```

Abra o endereço exibido pelo Vite (padrão: `http://localhost:5173`). O frontend usa `http://localhost:3333` como URL padrão da API. Para usar outra URL, configure `VITE_API_BASE_URL` no ambiente do frontend.

Para gerar e visualizar a versão de produção do frontend:

```powershell
npm run build
npm run preview
```

## :key: Credenciais de acesso para teste

As contas são criadas automaticamente pelo seed do backend:

| Papel | Login | Senha |
| --- | --- | --- |
| Cliente | `customer@test.com` | `c12345` |
| Funcionário | `employee@test.com` | `e12345` |
| Administrador | `admin@test.com` | `a12345` |

Use essas credenciais apenas no ambiente local de demonstração.

## :robot: Uso de ferramentas de Inteligência Artificial

Para a elaboração dos requisitos do sistema, foi utilizado o **ChatGPT** como ferramenta de apoio à definição e organização das funcionalidades. Na construção do protótipo, que serviu como referência visual para o desenvolvimento do frontend, foi utilizado o **Figma Make**. Durante a implementação, o **GitHub Copilot** foi empregado como ferramenta auxiliar em diferentes etapas do desenvolvimento, incluindo ajustes de estilo da interface, correção de bugs, implementação de componentes de menor complexidade, esclarecimento de dúvidas sobre bibliotecas e tecnologias utilizadas, como o **Zod**, e adequação da responsividade das páginas.

## :construction: Maiores dificuldades encontradas

Os principais pontos técnicos que exigiram atenção foram:

- Implementar autenticação e autorização diferentes para clientes, funcionários e administradores.
- Integrar as telas do Vue com a API Express e manter o feedback e os dados atualizados após as operações.
- Persistir pedidos e itens relacionados, validar os produtos e quantidades e calcular os valores no backend.
- Coordenar os estados do pedido entre o fluxo de criação do cliente e o acompanhamento pela equipe.

## :warning: Limitações conhecidas

- O banco SQLite é local ao ambiente onde o backend é executado; não há configuração de implantação ou banco de produção descrita no projeto.
- O gerenciamento administrativo permite criar e gerenciar clientes e funcionários, mas não permite criar, alterar ou excluir contas de administrador. Usuários com pedidos associados também não podem ser excluídos.

<!-- kit:fim-secoes-genericas -->

## :desktop_computer: Tecnologias e frameworks utilizados

**Frontend:**

- Vue 3 e TypeScript.
- Vite.
- Vuetify e Material Design Icons.
- Pinia e Vue Router.
- Axios e Zod.
- Lucide para ícones.

**Backend:**

- Node.js, TypeScript e Express.
- TypeORM com SQLite (`better-sqlite3`).
- JSON Web Token (`jsonwebtoken`) e `bcryptjs` para autenticação e hash de senhas.
- Zod para validação.
- CORS, dotenv e reflect-metadata.

## :shipit: Operações implementadas para cada entidade da aplicação

| Entidade | Criação | Leitura | Atualização | Remoção |
| --- | --- | --- | --- | --- |
| Usuário | X | X | X | X |
| Categoria | X | X | X | X |
| Produto | X | X | X | X |
| Pedido | X | X | X | — |
| Item do pedido | X (junto do pedido) | X (pelos detalhes do pedido) | — | — |

O CRUD administrativo de usuários se aplica a contas de cliente e funcionário. A remoção de usuários com pedidos associados é bloqueada para preservar o histórico. O cancelamento de pedido altera seu estado; não remove o registro.

O controle de estoque dos produtos é opcional. Quando ativado, a quantidade do produto é reduzida ao criar um pedido e reposta se o cliente cancelar enquanto o pedido ainda estiver pendente.

## :neckbeard: Rotas da API REST utilizadas

A URL base local é `http://localhost:3333`. As rotas abaixo são montadas sem o prefixo `/api`.

| Método HTTP | URL | Acesso |
| --- | --- | --- |
| POST | `/auth/register` | Público |
| POST | `/auth/login` | Público |
| GET | `/categories` | Público |
| GET | `/categories/:id` | Público |
| POST | `/categories` | Administrador |
| PATCH | `/categories/:id` | Administrador |
| DELETE | `/categories/:id` | Administrador |
| GET | `/products` | Público; aceita filtros e paginação |
| GET | `/products/:id` | Público |
| POST | `/products` | Administrador |
| PATCH | `/products/:id` | Administrador |
| DELETE | `/products/:id` | Administrador |
| POST | `/orders` | Cliente |
| GET | `/orders/my` | Cliente |
| GET | `/orders` | Funcionário ou administrador |
| GET | `/orders/:id` | Usuário autenticado; cliente restrito aos próprios pedidos |
| PATCH | `/orders/:id/status` | Funcionário ou administrador |
| PATCH | `/orders/:id/cancel` | Cliente; pedido próprio ainda pendente |
| GET | `/users/me` | Qualquer usuário autenticado |
| PATCH | `/users/me` | Qualquer usuário autenticado; atualiza apenas a própria conta |
| POST | `/users` | Administrador |
| GET | `/users` | Administrador |
| GET | `/users/:id` | Administrador |
| PATCH | `/users/:id` | Administrador |
| DELETE | `/users/:id` | Administrador |
