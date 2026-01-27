# Guia de Integração com Backend

## 1. Configuração Inicial

### 1.1 Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
VITE_API_URL=http://localhost:3000/api
```

**Nota:** O arquivo `.env.local` não deve ser commitado (já está em `.gitignore`)

## 2. Usando os Serviços de API

### 2.1 Serviço de Autenticação

```typescript
import { authService } from '@/services/authService';

// Login
const response = await authService.login({
  email: 'user@example.com',
  password: 'password123'
});

// Armazenar token
authService.setToken(response.token);

// Verificar autenticação
if (authService.isAuthenticated()) {
  // Usuário autenticado
}
```

### 2.2 Serviço de Transações

```typescript
import { transactionService } from '@/services/transactionService';

// Listar transações
const transactions = await transactionService.list();

// Listar com filtros
const filtered = await transactionService.listFiltered({
  startDate: '2024-01-01',
  endDate: '2024-12-31',
  type: 'expense'
});

// Criar transação
const newTransaction = await transactionService.create({
  title: 'Compras',
  amount: 150.50,
  date: '2024-01-27',
  category: 'shopping',
  type: 'expense'
});

// Atualizar transação
await transactionService.update(id, { amount: 200 });

// Deletar transação
await transactionService.delete(id);

// Obter resumo
const summary = await transactionService.getSummary();
```

### 2.3 Serviço de Categorias

```typescript
import { categoryService } from '@/services/categoryService';

// Listar categorias
const categories = await categoryService.list();

// Listar por tipo
const expenseCategories = await categoryService.listByType('expense');

// Criar categoria
const newCategory = await categoryService.create({
  name: 'Alimentação',
  color: '#FF6B6B',
  type: 'expense'
});
```

## 3. Usando em Componentes React

### 3.1 Com useState

```typescript
import { useState, useEffect } from 'react';
import { transactionService } from '@/services/transactionService';
import { toast } from 'sonner';

function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const data = await transactionService.list();
      setTransactions(data);
    } catch (error) {
      toast.error('Erro ao carregar transações');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await transactionService.delete(id);
      setTransactions(prev => prev.filter(t => t.id !== id));
      toast.success('Transação deletada');
    } catch (error) {
      toast.error('Erro ao deletar transação');
    }
  };

  if (loading) return <div>Carregando...</div>;

  return (
    <div>
      {transactions.map(transaction => (
        <div key={transaction.id}>
          <h3>{transaction.title}</h3>
          <p>R$ {transaction.amount}</p>
          <button onClick={() => handleDelete(transaction.id)}>Deletar</button>
        </div>
      ))}
    </div>
  );
}
```

### 3.2 Criando um Custom Hook

```typescript
// src/hooks/useTransactions.ts
import { useState, useEffect } from 'react';
import { transactionService, Transaction } from '@/services/transactionService';
import { toast } from 'sonner';

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  const list = async () => {
    try {
      setLoading(true);
      const data = await transactionService.list();
      setTransactions(data);
    } catch (error) {
      toast.error('Erro ao carregar transações');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const create = async (data: any) => {
    try {
      const newTransaction = await transactionService.create(data);
      setTransactions(prev => [...prev, newTransaction]);
      toast.success('Transação criada');
      return newTransaction;
    } catch (error) {
      toast.error('Erro ao criar transação');
      throw error;
    }
  };

  const remove = async (id: string) => {
    try {
      await transactionService.delete(id);
      setTransactions(prev => prev.filter(t => t.id !== id));
      toast.success('Transação deletada');
    } catch (error) {
      toast.error('Erro ao deletar transação');
      throw error;
    }
  };

  useEffect(() => {
    list();
  }, []);

  return { transactions, loading, list, create, remove };
}
```

Usar o hook:
```typescript
function TransactionsPage() {
  const { transactions, loading, create, remove } = useTransactions();

  return (
    // seu JSX aqui
  );
}
```

## 4. Tratamento de Erros

O serviço de API lança `ApiError` que contém:
- `status`: Código HTTP
- `message`: Mensagem de erro
- `data`: Resposta do servidor

```typescript
import { ApiError } from '@/services/api';

try {
  await transactionService.create(data);
} catch (error) {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      // Não autenticado - redirecionar para login
    } else if (error.status === 400) {
      // Erro de validação
      console.log(error.data);
    }
  }
}
```

## 5. Adicionando Token de Autenticação

Para incluir o token em todas as requisições:

```typescript
// src/services/api.ts - Modificar a função fetch

async function fetchWithAuth(url: string, options: RequestInit) {
  const token = localStorage.getItem('token');
  
  if (token) {
    options.headers = {
      ...options.headers,
      'Authorization': `Bearer ${token}`
    };
  }

  return fetch(url, options);
}
```

## 6. Exemplo: Integrar Login

```typescript
// No seu AuthContext.tsx
import { authService } from '@/services/authService';

async function handleLogin(email: string, password: string) {
  try {
    const response = await authService.login({ email, password });
    authService.setToken(response.token);
    setUser(response.user);
    setIsAuthenticated(true);
  } catch (error) {
    console.error('Login failed:', error);
  }
}
```

## 7. Endpoints Esperados do Backend

O backend deve possuir os seguintes endpoints:

### Autenticação
- `POST /auth/login` - Login
- `POST /auth/register` - Registro
- `POST /auth/recovery` - Recuperação de senha
- `GET /auth/me` - Obter usuário atual

### Transações
- `GET /transactions` - Listar todas
- `GET /transactions?startDate=...&endDate=...` - Com filtros
- `GET /transactions/summary` - Resumo
- `GET /transactions/:id` - Buscar por ID
- `POST /transactions` - Criar
- `PUT /transactions/:id` - Atualizar
- `DELETE /transactions/:id` - Deletar

### Categorias
- `GET /categories` - Listar
- `GET /categories/:id` - Buscar
- `POST /categories` - Criar
- `PUT /categories/:id` - Atualizar
- `DELETE /categories/:id` - Deletar
