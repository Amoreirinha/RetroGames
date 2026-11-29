# RetroGames

Loja virtual de jogos retrô: catálogo de cartuchos e discos clássicos, carrinho de compras, finalização de pedido e área administrativa para gerenciar jogos e plataformas.

Projeto Integrador desenvolvido em grupo (versão **básica** do Desafio: Módulo de Compras C01 a C05).

## Integrantes

| Nome | Matrícula |
| --- | --- |
| Victória A. Tambasco | 2025.1.08.030 |
| Joaquim Pedro do Nascimento Moreira de Jesus | 2025.1.08.014 |

---

## Funcionalidades

### Visitante
- Catálogo paginado com busca por nome e filtros por plataforma e gênero (os filtros ficam na URL)
- Página de detalhe do jogo com preço, condição, gêneros e estoque

### Cliente (Módulo de Compras)
| Código | Funcionalidade |
| --- | --- |
| C01 | Cadastro de cliente (já entra logado após o cadastro) |
| C02/C03 | Carrinho: adicionar, alterar quantidade, remover e esvaziar (limite de 10 unidades por jogo, respeitando o estoque) |
| C04 | Finalização da compra: preço e estoque conferidos no servidor, gravação em transação |
| C05 | Meus pedidos: histórico com itens, total e situação do pedido |

### Administrador
- Cadastro, edição e desativação de jogos (jogos inativos somem do catálogo)
- Cadastro, edição e exclusão de plataformas (plataformas com jogos não podem ser excluídas)

### Experiência de uso
- Identidade visual própria com tema “fliperama”: paleta neon, fonte pixel nos títulos e ícones em pixel art
- Layout responsivo: no celular, as tabelas viram cards e o menu fica recolhível
- Heurísticas de Nielsen: mensagens de sucesso e erro (toasts), confirmação antes de ações destrutivas, estados de carregamento, vazio e erro, e prevenção de erros (limites de quantidade, botões desabilitados quando a ação não é possível)

---

## Tecnologias

**Back-end**
- .NET 10 · ASP.NET Core Web API
- MySQL com MySqlConnector (SQL escrito à mão, sem ORM)
- FluentValidation (validação das requisições)
- Autenticação por cookie HttpOnly; senha guardada com hash (`IPasswordHasher`)
- DotNetEnv (configuração por arquivo `.env`)
- Swagger UI (documentação da API)

**Front-end**
- React 19 + Vite
- React Router
- Bootstrap 5 + tema próprio (`src/styles/tema.css`)
- Axios (usado somente em `src/api/api.js`)

**Testes**
- xUnit + Moq (repositórios simulados, sem banco de dados)

---

## Estrutura

```
retrogames/
├── RetroGames.Model/              # Entidades e constantes
├── RetroGames.Repository/         # Acesso ao MySQL (uma tabela por consulta)
├── RetroGames.Services/           # Regras de negócio e erros de negócio
├── RetroGames.WebApi.ApiModels/   # Modelos de requisição e resposta da API
├── RetroGames.WebApi/             # Controllers, validators, mappers e configuração
├── RetroGames.WebApi.UnitTests/   # Testes unitários dos Services
├── database/                      # Scripts SQL
└── retrogames.web/                # Front-end React
```

**Arquitetura em camadas:** Controller → Service → Repository. Os Services recebem os repositórios por injeção de dependência (`IRepositorySet`). Cada consulta lê uma única tabela, e as informações são combinadas com LINQ no Service. Os erros de negócio saem num envelope padronizado, com código e mensagem.

---

## Como executar

### Pré-requisitos
- [.NET SDK 10](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) 20 ou superior
- MySQL 8

### 1. Banco de dados
Execute os scripts da pasta `database/` nesta ordem:

```
01_create_tables.sql
02_insert_data.sql
03_insert_jogo_genero.sql
script_pedidos.sql
```

> `04_consultas_e_testes.sql` contém apenas consultas de conferência e é opcional.

### 2. Configuração (`.env`)
Copie o arquivo `.env.example` para `.env`, na raiz do projeto, e preencha:

```env
ConnectionStrings__Default=server=localhost;port=3306;database=SEU_BANCO;user=SEU_USUARIO;password=SUA_SENHA
AdminInicial__Email=admin@retrogames.com
AdminInicial__Senha=SUA_SENHA
```

Na primeira execução, a API cria automaticamente um administrador com o e-mail e a senha informados.

> O arquivo `.env` contém senhas e **não deve ser enviado ao GitHub**.

### 3. API
```bash
cd RetroGames.WebApi
dotnet run
```
A API sobe em `http://localhost:5080`. Em ambiente de desenvolvimento, a documentação fica em `http://localhost:5080/swagger`.

### 4. Front-end
Em outro terminal:
```bash
cd retrogames.web
npm install
npm run dev
```
Acesse `http://localhost:5173`. O Vite encaminha as chamadas `/api` para a API, então o cookie de sessão funciona sem configuração extra.

---

## Testes

```bash
dotnet test
```

São **35 testes unitários**, todos com os repositórios simulados com Moq. Nenhum teste usa o banco de dados ou depende da ordem de execução. Todos seguem o padrão **Arrange / Act / Assert** e o nome `Metodo_Cenario_Resultado`.

| Classe | Testes | O que cobre |
| --- | --- | --- |
| `PlataformaServiceTests` | 6 | Plataforma não encontrada, nome duplicado (RN01), alteração mantendo o nome, exclusão com jogos (RN02) |
| `JogoServiceTests` | 8 | Plataforma, condição e gênero inexistentes, filtro por gênero com LINQ, montagem da listagem, jogo não encontrado |
| `GeneroServiceTests` | 1 | Listagem dos gêneros |
| `CondicaoJogoServiceTests` | 1 | Listagem das condições |
| `PedidoServiceTests` | 13 | Pedido sem itens, quantidade inválida, jogo indisponível, estoque insuficiente, total com o preço do banco, Meus pedidos e acesso ao pedido |
| `AutenticacaoServiceTests` | 5 | E-mail duplicado, cadastro com perfil Cliente e senha com hash, login |

> Alguns testes usam `[Theory]` com mais de um caso, por isso o total de execuções pode ser maior que o de métodos.

Para gerar a versão de produção do front-end:
```bash
cd retrogames.web
npm run build
```

---

## Endpoints

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| POST | `/api/Autenticacao/cadastrar` | Público | Cadastro de cliente (C01) |
| POST | `/api/Autenticacao/login` | Público | Login |
| POST | `/api/Autenticacao/logout` | Logado | Logout |
| GET | `/api/Autenticacao/eu` | Logado | Usuário atual |
| GET | `/api/Jogo` | Público | Lista paginada com filtros |
| GET | `/api/Jogo/{id}` | Público | Detalhe do jogo |
| POST · PUT · DELETE | `/api/Jogo` | Administrador | Cadastrar, alterar e desativar jogo |
| GET | `/api/Plataforma` | Público | Lista de plataformas |
| POST · PUT · DELETE | `/api/Plataforma` | Administrador | Cadastrar, alterar e excluir plataforma |
| GET | `/api/Genero` | Público | Lista de gêneros |
| GET | `/api/CondicaoJogo` | Público | Lista de condições |
| POST | `/api/Pedido` | Logado | Finalizar compra (C04) |
| GET | `/api/Pedido/meus` | Logado | Meus pedidos (C05) |
| GET | `/api/Pedido/{id}` | Dono ou administrador | Detalhe do pedido |

## Erros de negócio

| Código | Erro | HTTP |
| --- | --- | --- |
| 100 | Plataforma não encontrada | 404 |
| 101 | Já existe uma plataforma com este nome | 409 |
| 102 | Plataforma possui jogos associados | 409 |
| 103 | Jogo não encontrado | 404 |
| 104 | Condição de jogo não encontrada | 404 |
| 105 | Gênero não encontrado | 404 |
| 106 | E-mail já cadastrado | 409 |
| 109 | Pedido não encontrado | 404 |
| 110 | Jogo indisponível para venda | 400 |
| 111 | Estoque insuficiente | 409 |
| 112 | Pedido sem itens | 400 |
| 113 | Quantidade por item fora de 1 a 10 | 400 |

---

## Segurança

- A sessão fica num cookie **HttpOnly**: nenhum token é guardado no `localStorage`
- Senhas guardadas apenas como hash
- Todos os valores no SQL são parametrizados
- O preço do pedido vem sempre do banco, nunca do navegador
- A baixa de estoque é condicional (`UPDATE ... WHERE qt_estoque >= quantidade`), o que impede vender mais do que há em estoque quando duas compras acontecem ao mesmo tempo
