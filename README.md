# Cookbook MVP: Classificação de Receitas com Machine Learning

Aplicação full stack de livro de receitas (**Cookbook**) integrada a dois modelos clássicos de Machine Learning (`scikit-learn`):

- **Categoria** da receita (11 classes), prevista a partir dos ingredientes.
- **Origem culinária** da receita (27 classes), também prevista a partir dos ingredientes.

As categorias alimentam recomendações personalizadas na aba **For You**.

## Sumário

- [Arquitetura](#arquitetura)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Como rodar](#como-rodar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Machine Learning e notebooks](#machine-learning-e-notebooks)
- [Testes automatizados (PyTest)](#testes-automatizados-pytest)
- [Principais endpoints da API](#principais-endpoints-da-api)
- [Reflexão sobre privacidade e segurança](#reflexão-sobre-privacidade-e-segurança)

---

## Arquitetura

```mermaid
flowchart LR
    U(("Usuário")) -->|navegador| F

    subgraph projeto["Monorepo cookbook-mvp-public"]
        F["frontend/<br/>SPA em Vanilla JS (Nginx :8080)"]
        A["src/<br/>API Flask + SQLAlchemy (:5000)"]
        M["ml/models/<br/>category_model.pkl<br/>origin_model.pkl"]
        DB[("SQLite<br/>usuários e receitas")]
    end

    F -->|"REST/JSON"| A
    A -->|"joblib (carregado 1x)"| M
    A -->|"leitura e escrita"| DB
```

- **Front-end (`frontend/`):** SPA em Vanilla JS, servida na porta `8080`. Permite cadastrar e editar receitas com predição sob demanda (**Predict category** e **Predict origin**), exibe badges de categoria e bandeirinhas de origem nos cards, e oferece as abas **Discover** (receitas públicas) e **For You** (recomendações ponderadas).
- **Back-end (`src/`):** API REST em Flask + SQLAlchemy + Pydantic. Carrega os pipelines `.pkl` uma única vez na inicialização, expõe os endpoints de predição e valida `category` e `origin` por `Literal` fechado.
- **Machine Learning (`ml/`):** amostras balanceadas do dataset Food.com, scripts de preparação, notebooks de treinamento e avaliação, e pipelines exportados com `joblib`.
- **Testes (`tests/`):** suíte PyTest de qualidade dos modelos (formato da saída, thresholds de `accuracy` e `F1-macro` em holdouts fixos e latência de inferência).

---

## Estrutura do repositório

```text
cookbook-mvp-public/
├── docker-compose.yml        # Orquestra API (:5000) e front-end (:8080)
├── Dockerfile                # Imagem da API Flask + ml/models
├── requirements.txt          # Dependências Python (versão do scikit-learn fixada)
├── frontend/                 # SPA Vanilla JS + Dockerfile Nginx
├── src/app/                  # API Flask (blueprints, services, schemas, ORM, seed)
├── ml/
│   ├── data/                 # Amostras balanceadas (category e origin)
│   ├── models/               # Pipelines exportados (category_model.pkl, origin_model.pkl)
│   ├── notebooks/            # Notebooks de treinamento e avaliação
│   ├── category_mapping.md   # Regras de mapeamento das 11 categorias
│   └── origin_mapping.md     # Regras de mapeamento das 27 origens
└── tests/
    ├── fixtures/             # Holdouts fixos (20% estratificados, fora do treino)
    ├── test_category_model_performance.py
    └── test_origin_model_performance.py
```

---

## Como rodar

### Opção 1: Docker Compose (recomendado)

Na raiz do repositório:

```bash
docker compose up --build
```

| Serviço | Endereço |
|---|---|
| Front-end | `http://localhost:8080` |
| API | `http://localhost:5000` |
| Documentação OpenAPI (Swagger) | `http://localhost:5000/docs` |

O `seed` já é executado automaticamente na inicialização do container (também pode ser reexecutado com `docker compose exec api flask seed`), criando os seguintes usuários de exemplo em inglês com `category` e `origin` preenchidos (senha padrão: `cookbook123`):

| E-mail |
|---|
| `maria@cookbook.dev` |
| `joao@cookbook.dev` |
| `elena@cookbook.dev` |
| `kenji@cookbook.dev` |

### Opção 2: Localmente (sem Docker)

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

PYTHONPATH=src flask --app app.app seed
PYTHONPATH=src flask --app app.app run --port 5000
```

Em outro terminal, sirva o front-end estático:

```bash
python3 -m http.server 8080 --directory frontend
```

---

## Variáveis de ambiente

Copie `.env.example` para `.env` se precisar customizar alguma variável.

| Variável | Padrão | Descrição |
|---|---|---|
| `DATABASE_URL` | `sqlite:///instance/app.sqlite` | String de conexão do SQLAlchemy |
| `MAX_UPLOAD_BYTES` | `1048576` (1 MB) | Tamanho máximo de upload |
| `OCR_SPACE_API_KEY` | *(vazio)* | Chave opcional do OCR.space para importação de rascunhos |

### Como obter a chave do OCR.space (opcional)

A importação de rascunhos a partir de imagem ou PDF é opcional neste MVP. Para habilitá-la:

1. Acesse [ocr.space/ocrapi](https://ocr.space/ocrapi) e clique em **Register for a free key**.
2. Preencha o cadastro e siga as instruções enviadas para obter sua chave.
3. Defina o valor recebido em `OCR_SPACE_API_KEY` no arquivo `.env`.

---

## Machine Learning e notebooks

Os dois modelos comparam 8 pipelines: `TfidfVectorizer` combinado com KNN, Árvore de Decisão, Naive Bayes Multinomial e SVM Linear, cada um com e sem `StandardScaler(with_mean=False)`. A seleção usa validação cruzada estratificada (5 folds, `F1-macro`) e otimização via `GridSearchCV`.

| Modelo | Classes | Artefato | Holdout (20% estratificado) | Notebook |
|---|---|---|---|---|
| Categoria | 11 | `ml/models/category_model.pkl` | 880 receitas | [GitHub](ml/notebooks/recipe_category_classifier.ipynb) · [Colab](https://colab.research.google.com/github/marstins/cookbook-mvp-public/blob/main/ml/notebooks/recipe_category_classifier.ipynb) |
| Origem culinária | 27 | `ml/models/origin_model.pkl` | 2.069 receitas | [GitHub](ml/notebooks/recipe_origin_classifier.ipynb) · [Colab](https://colab.research.google.com/github/marstins/cookbook-mvp-public/blob/main/ml/notebooks/recipe_origin_classifier.ipynb) |

Os notebooks carregam os CSVs diretamente pela URL `raw` do GitHub e podem ser executados do zero no Google Colab, sem configuração adicional.

---

## Testes automatizados (PyTest)

Os testes validam os modelos exportados (`.pkl`) sobre os holdouts fixos versionados em `tests/fixtures/`. Verificam o formato válido das predições, o desempenho mínimo (`accuracy` e `F1-macro`) e a latência de inferência em lote.

```bash
PYTHONPATH=src pytest -v
```

| Arquivo | Critérios de falha |
|---|---|
| `tests/test_category_model_performance.py` | `accuracy < 0.60`, `F1-macro < 0.60` ou saída fora das 11 classes válidas |
| `tests/test_origin_model_performance.py` | `accuracy < 0.42`, `F1-macro < 0.40` ou saída fora das 27 classes válidas |

---

## Principais endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/auth/login` | Autenticação de usuário |
| `POST` | `/users/` | Cadastro de usuário |
| `POST` | `/recipes/predict-category` | Prevê a categoria a partir de `{"ingredients": [...]}` |
| `POST` | `/recipes/predict-origin` | Prevê a origem culinária a partir de `{"ingredients": [...]}` |
| `GET` | `/recipes/discover` | Lista receitas públicas de outros usuários |
| `GET` | `/recipes/for-you` | Recomenda receitas públicas ponderadas pelo perfil de categorias do usuário |
| `GET`, `POST`, `PUT`, `DELETE` | `/recipes/...` | CRUD de receitas |

---

## Reflexão sobre privacidade e segurança

Os modelos implementados neste MVP não lidam diretamente com dados sensíveis, tratando apenas de categorias e origens das receitas. Contudo, o ato de categorizar e, portanto, criar um perfil (como é feito no endpoint `/recipes/for-you`) a partir das receitas que o usuário possui salvas gera insumo para identificar padrões de comportamento do usuário.

Esse perfilamento pode levar à **inferência de dados sensíveis**: a combinação de ingredientes, categorias e origens culinárias pode revelar indiretamente condições de saúde (ex.: dietas sem glúten ou sem açúcar), crenças religiosas (ex.: ausência de carne suína, padrões halal ou kosher) ou origem cultural e étnica, mesmo sem o usuário declarar essas informações explicitamente.

Para mitigar esses riscos, algumas decisões foram adotadas desde o desenho deste MVP:

- **Predição opcional e sob demanda:** os modelos só são acionados quando o usuário clica em *Predict category* ou *Predict origin*, com total liberdade para editar ou deixar os campos vazios antes ou depois de salvar.
- **Minimização de dados:** os endpoints `/recipes/predict-category` e `/recipes/predict-origin` recebem apenas a lista de ingredientes, sem associação a `user_id` e sem persistência de logs das entradas. Já o `/recipes/for-you` calcula a distribuição de categorias em tempo de consulta, sem armazenar uma tabela dedicada de perfil comportamental.
- **Separação de fluxos:** a aba **Discover** permanece neutra e sem perfilamento, e as recomendações ponderadas ficam isoladas na aba **For You**.

Em um ambiente de produção, evoluções recomendadas incluem oferecer *opt-out* explícito do perfilamento de recomendações, transparência na interface sobre o motivo pelo qual uma receita foi sugerida e garantia de exclusão completa dos dados quando o usuário encerrar sua conta.
