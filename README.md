# Instalação

Os comandos foram escritos para o Ubuntu (WSL, máquina virtual ou servidor).

## 1. Ferramentas

É necessário o Node.js 20.19 ou superior (na versão 20) ou 22.12 ou superior.

```bash
sudo apt update
sudo apt install git curl postgresql postgresql-contrib -y
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install nodejs -y
```

## 2. Código-fonte

```bash
git clone https://github.com/IzesStella/GeradorDeProvas-IFPE.git
cd GeradorDeProvas-IFPE/backend
npm install
```

## 3. Banco de dados

Escolha uma senha só com letras e números e troque `SENHA_DO_BANCO` por ela.

```bash
sudo service postgresql start
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'SENHA_DO_BANCO';"
sudo -u postgres psql -c "CREATE DATABASE gerador_db;"
psql "postgresql://postgres:SENHA_DO_BANCO@localhost:5432/gerador_db" -f src/config/schema.sql
```

## 4. Senha do painel administrativo

Troque `SENHA_DO_PAINEL` pela senha escolhida e copie o resultado inteiro (um texto que começa com `$2b$12$`).

```bash
npm run gerar-hash -- "SENHA_DO_PAINEL"
```

## 5. Variáveis de ambiente do backend

Na pasta `backend`, troque `SENHA_DO_BANCO`, `USUARIO_DO_PAINEL` e `HASH_COPIADO` antes de rodar:

```bash
echo 'PORT=3333
DATABASE_URL="postgresql://postgres:SENHA_DO_BANCO@localhost:5432/gerador_db"
ADMIN_USUARIO=USUARIO_DO_PAINEL
ADMIN_SENHA_HASH="HASH_COPIADO"' > .env
```

Confira se o arquivo `.env` ficou com 4 linhas. Ele guarda as credenciais e não deve ser enviado ao repositório.

## 6. Importação das questões

Execute uma única vez, na instalação:

```bash
node importar_questoes.js
```

Se a tabela já tiver questões, o script não altera nada.

## 7. Backend

```bash
npm run dev
```

Deixe esse terminal aberto. O backend usa a porta 3333.

## 8. Frontend

Em outro terminal, na pasta onde o projeto foi clonado:

```bash
cd GeradorDeProvas-IFPE/frontend
npm install
```

**No próprio computador:**

```bash
npm run dev
```

Acesse http://localhost:5173.

**Em servidor ou máquina virtual,** informe antes o endereço do backend, trocando `IP-DA-VM` pelo IP da máquina:

```bash
echo 'VITE_API_URL=http://IP-DA-VM:3333' > .env
npm run dev -- --host
```

Acesse `http://IP-DA-VM:5173`. Sempre que o `.env` for alterado, reinicie o frontend.

## 9. Painel administrativo

Entre com o usuário definido em `ADMIN_USUARIO` e a senha escolhida no passo 4.