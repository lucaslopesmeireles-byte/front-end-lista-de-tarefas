// URL base da sua API
const API_URL = 'http://localhost:8080/tarefas'; 
const listaTarefasDiv = document.getElementById('tarefas-lista');
const formCadastro = document.getElementById('form-cadastro');

// ========================================================
// 1. GET - Listar Todas as Tarefas
// Endpoint: GET /tarefas
// ========================================================
async function listarTarefas() {
    try {
        listaTarefasDiv.innerHTML = 'Carregando tarefas...';
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`Erro ao listar tarefas: ${response.status}`);
        }
        
        const tarefas = await response.json();
        
        // Renderiza a lista no HTML
        renderizarTarefas(tarefas);

    } catch (error) {
        console.error("Erro na listagem:", error);
        listaTarefasDiv.innerHTML = `<p style="color: red;">Erro ao carregar as tarefas: ${error.message}</p>`;
        listaTarefasDiv.innerHTML += `<p>Verifique se o seu Backend (Spring Boot) está rodando em ${API_URL}</p>`;
    }
}

// Função auxiliar para criar a visualização no HTML
function renderizarTarefas(tarefas) {
    if (tarefas.length === 0) {
        listaTarefasDiv.innerHTML = '<p>Nenhuma tarefa cadastrada.</p>';
        return;
    }

    listaTarefasDiv.innerHTML = '';
    
    tarefas.forEach(tarefa => {
        const item = document.createElement('div');
        item.className = 'tarefa-item';
        item.innerHTML = `
            ID: ${tarefa.id} | 
            Título: <strong>${tarefa.titulo}</strong>
            <button onclick="deletarTarefa(${tarefa.id})">Deletar (DELETE)</button>
            <button onclick="prepararAtualizacao(${tarefa.id}, '${tarefa.titulo}')">Editar (PUT)</button>
        `;
        listaTarefasDiv.appendChild(item);
    });
}

// ========================================================
// 2. POST - Cadastrar Nova Tarefa
// Endpoint: POST /tarefas
// ========================================================
formCadastro.addEventListener('submit', async (e) => {
    e.preventDefault();
    const tituloInput = document.getElementById('titulo-cadastro');
    const novoTitulo = tituloInput.value;
    
    const novaTarefa = {
        // Supondo que a entidade Tarefa tenha apenas 'id' e 'titulo'
        // O ID será gerado pelo backend
        titulo: novoTitulo
    };

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(novaTarefa)
        });

        if (!response.ok) {
            throw new Error(`Erro ao cadastrar tarefa: ${response.status}`);
        }

        tituloInput.value = ''; // Limpa o campo
        listarTarefas(); // Atualiza a lista
    } catch (error) {
        console.error("Erro no cadastro:", error);
        alert(`Erro ao cadastrar: ${error.message}`);
    }
});

// ========================================================
// 3. PUT - Atualizar Tarefa
// Endpoint: PUT /tarefas/{id}
// ========================================================
// Função para simular a edição (cria um prompt simples)
async function prepararAtualizacao(id, tituloAtual) {
    const novoTitulo = prompt(`Editando Tarefa ${id}. Novo Título para "${tituloAtual}":`);
    
    if (novoTitulo === null || novoTitulo.trim() === '') {
        alert("Atualização cancelada.");
        return;
    }
    
    const tarefaAtualizada = {
        titulo: novoTitulo
    };

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(tarefaAtualizada)
        });

        if (!response.ok) {
             throw new Error(`Erro ao atualizar tarefa: ${response.status}`);
        }

        listarTarefas();
    } catch (error) {
        console.error("Erro na atualização:", error);
        alert(`Erro ao atualizar: ${error.message}`);
    }
}

// ========================================================
// 4. DELETE - Apagar Tarefa
// Endpoint: DELETE /tarefas/{id}
// ========================================================
async function deletarTarefa(id) {
    if (!confirm(`Tem certeza que deseja deletar a tarefa ID: ${id}?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (response.status !== 200 && response.status !== 204) {
             // 204 No Content é comum para DELETE
             // Se o Spring retornar 200 OK e não 204 No Content, funciona também
             if (response.status === 404) {
                 throw new Error("Tarefa não encontrada.");
             }
             throw new Error(`Erro ao deletar tarefa: ${response.status}`);
        }

        listarTarefas(); // Atualiza a lista
    } catch (error) {
        console.error("Erro ao deletar:", error);
        alert(`Erro ao deletar: ${error.message}`);
    }
}

// Inicializa a listagem quando a página carrega
document.addEventListener('DOMContentLoaded', listarTarefas);