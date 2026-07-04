package main

import (
	"fmt"
	"log"
	"net/http"
	"pert8_intro/configs"
	"pert8_intro/handlers"
	"pert8_intro/middlewares"
	"pert8_intro/repository"
	"pert8_intro/usecase"
)

func buildEventHandler() *handlers.EventHandler {
	eventRepo := repository.NewMySQLEventRepository(configs.DB)
	eventUsecase := usecase.NewEventUsecase(eventRepo)
	return handlers.NewEventHandler(eventUsecase)
}

func main() {
	PORT := 2355

	if err := configs.ConnectDB(); err != nil {
		log.Printf("Database tidak tersedia: %v ", err )
	}
	
	if configs.DB != nil {
		defer func() {
			if err := configs.DB.Close(); err != nil {
				log.Printf("Error closing database connection: %v", err)
			}
		}()
	}

	mux := http.NewServeMux()
	fileServer := http.FileServer(http.Dir("event"))
	eventHandler := buildEventHandler()

	mux.HandleFunc("/api/events", eventHandler.HandleEvents)
	mux.HandleFunc("/api/events/", eventHandler.HandleEvents)
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		handlers.ServeStaticFile(w, r, "event", fileServer)
	})

	logMux := middlewares.LogRequestHandler(mux)

	fmt.Printf("server jalan di http://localhost:%d\n", PORT)
	log.Fatal(http.ListenAndServe(fmt.Sprintf(":%d", PORT), logMux))
}
