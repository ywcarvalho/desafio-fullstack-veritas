package main

import (
	"encoding/json"
	"net/http"
	"strconv"
	"sync"
)

// taskStore é nosso "banco de dados" em memória.
// Usamos um mutex para lidar com concorrência de forma segura.
type taskStore struct {
	sync.RWMutex
	tasks  map[string]Task
	nextID int
}

// newInMemoryTaskStore inicializa nosso armazenamento em memória
func newInMemoryTaskStore() *taskStore {
	return &taskStore{
		tasks:  make(map[string]Task),
		nextID: 1,
	}
}

// handleTasks é o handler principal que roteia baseado no método HTTP
func (s *taskStore) handleTasks(w http.ResponseWriter, r *http.Request) {
	// Extrai o ID da URL. Ex: /tasks/1
	var id string // <-- 1. APENAS DECLARE A VARIÁVEL AQUI

	// <-- 2. ADICIONE ESTA VERIFICAÇÃO "if"
	if len(r.URL.Path) > len("/tasks/") {
		id = r.URL.Path[len("/tasks/"):] // <-- 3. MOVA A LÓGICA PARA DENTRO DO "if"
	}

	switch r.Method {
	case http.MethodGet:
		s.getTasks(w, r)
	case http.MethodPost:
		s.createTask(w, r)
	case http.MethodPut:
		if id == "" {
			http.Error(w, "ID da tarefa é obrigatório para atualização", http.StatusBadRequest)
			return
		}
		s.updateTask(w, r, id)
	case http.MethodDelete:
		if id == "" {
			http.Error(w, "ID da tarefa é obrigatório para exclusão", http.StatusBadRequest)
			return
		}
		s.deleteTask(w, r, id)
	default:
		http.Error(w, "Método não permitido", http.StatusMethodNotAllowed)
	}
}

// getTasks (GET /tasks) - Lista todas as tarefas
func (s *taskStore) getTasks(w http.ResponseWriter, r *http.Request) {
	s.RLock()
	defer s.RUnlock()

	// Converte o mapa de tarefas em um slice para a resposta JSON
	tasks := make([]Task, 0, len(s.tasks))
	for _, task := range s.tasks {
		tasks = append(tasks, task)
	}

	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(tasks); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
	}
}

// createTask (POST /tasks) - Cria uma nova tarefa
func (s *taskStore) createTask(w http.ResponseWriter, r *http.Request) {
	var task Task
	if err := json.NewDecoder(r.Body).Decode(&task); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	// Validação básica (título obrigatório)
	if task.Title == "" {
		http.Error(w, "O título é obrigatório", http.StatusBadRequest)
		return
	}

	s.Lock()
	defer s.Unlock()

	// Gera um novo ID e define o status padrão
	idStr := strconv.Itoa(s.nextID)
	s.nextID++
	task.ID = idStr
	if task.Status == "" {
		task.Status = StatusTodo // Status padrão
	}

	s.tasks[task.ID] = task

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(task)
}

// updateTask (PUT /tasks/{id}) - Atualiza uma tarefa existente
func (s *taskStore) updateTask(w http.ResponseWriter, r *http.Request, id string) {
	s.Lock()
	defer s.Unlock()

	// Verifica se a tarefa existe
	_, ok := s.tasks[id]
	if !ok {
		http.Error(w, "Tarefa não encontrada", http.StatusNotFound)
		return
	}

	var updatedTask Task
	if err := json.NewDecoder(r.Body).Decode(&updatedTask); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	// Validação (título obrigatório)
	if updatedTask.Title == "" {
		http.Error(w, "O título é obrigatório", http.StatusBadRequest)
		return
	}

	// Validação (status válido)
	if updatedTask.Status != StatusTodo && updatedTask.Status != StatusInProgress && updatedTask.Status != StatusDone {
		http.Error(w, "Status inválido", http.StatusBadRequest)
		return
	}

	// Atualiza a tarefa mantendo o ID
	updatedTask.ID = id
	s.tasks[id] = updatedTask

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(updatedTask)
}

// deleteTask (DELETE /tasks/{id}) - Exclui uma tarefa
func (s *taskStore) deleteTask(w http.ResponseWriter, r *http.Request, id string) {
	s.Lock()
	defer s.Unlock()

	// Verifica se a tarefa existe
	if _, ok := s.tasks[id]; !ok {
		http.Error(w, "Tarefa não encontrada", http.StatusNotFound)
		return
	}

	delete(s.tasks, id)
	w.WriteHeader(http.StatusNoContent)
}
