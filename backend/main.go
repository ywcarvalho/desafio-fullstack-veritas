package main

import (
	"log"
	"net/http"
)

// corsMiddleware adiciona os headers CORS necessários
func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Permite acesso do frontend React (ajuste a porta se necessário)
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:3000")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

		// Se for uma requisição OPTIONS (preflight), apenas retorne OK
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}

		// Continua para o próximo handler
		next.ServeHTTP(w, r)
	})
}

func main() {
	// Inicializa o armazenamento em memória
	store := newInMemoryTaskStore()

	// Configura o roteador
	mux := http.NewServeMux()

	// Roteia /tasks e /tasks/{id} para o handler principal
	// O trailing slash em "/tasks/" é importante para capturar IDs
	mux.HandleFunc("/tasks", store.handleTasks)
	mux.HandleFunc("/tasks/", store.handleTasks)

	// Aplica o middleware CORS
	handler := corsMiddleware(mux)

	log.Println("Servidor Go iniciado na porta :8080")
	if err := http.ListenAndServe(":8080", handler); err != nil {
		log.Fatalf("Não foi possível iniciar o servidor: %v", err)
	}
}
