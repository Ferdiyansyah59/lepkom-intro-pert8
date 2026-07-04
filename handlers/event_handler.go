package handlers

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"strconv"

	"pert8_intro/models"
	"pert8_intro/usecase"
	"pert8_intro/utils"
)

type EventHandler struct {
	usecase usecase.EventUsecase
}

func NewEventHandler(eventUsecase usecase.EventUsecase) *EventHandler {
	return &EventHandler{usecase: eventUsecase}
}

func (handler *EventHandler) HandleEvents(w http.ResponseWriter, r *http.Request) {
	setJSONHeaders(w)

	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusOK)
		return
	}

	id, err := parseEventID(r.URL.Path)
	if err != nil {
		utils.RespondError(w, "ID tidak valid", http.StatusBadRequest)
		return
	}

	switch r.Method {
	case http.MethodGet:
		handler.handleGetEvents(w, id)
	case http.MethodPost:
		handler.handlePostEvent(w, r)
	case http.MethodPut:
		handler.handleUpdateEvent(w, r, id)
	case http.MethodDelete:
		handler.handleDeleteEvent(w, id)
	default:
		utils.RespondError(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

func (handler *EventHandler) handleGetEvents(w http.ResponseWriter, id int) {
	if id == 0 {
		events, err := handler.usecase.GetEvents()
		if err != nil {
			respondUsecaseError(w, err, "Gagal mengambil data event")
			return
		}

		w.WriteHeader(http.StatusOK)
		utils.RespondJSON(w, events)
		return
	}

	event, err := handler.usecase.GetEventByID(id)
	if err != nil {
		respondUsecaseError(w, err, "Gagal mengambil data event")
		return
	}

	w.WriteHeader(http.StatusOK)
	utils.RespondJSON(w, event)
}

func (handler *EventHandler) handlePostEvent(w http.ResponseWriter, r *http.Request) {
	var event models.Event
	if err := json.NewDecoder(r.Body).Decode(&event); err != nil {
		log.Printf("JSON decode error: %v", err)
		utils.RespondError(w, "Data tidak valid: "+err.Error(), http.StatusBadRequest)
		return
	}

	created, err := handler.usecase.CreateEvent(event)
	if err != nil {
		respondUsecaseError(w, err, "Gagal menambahkan event")
		return
	}

	w.WriteHeader(http.StatusCreated)
	utils.RespondJSON(w, map[string]any{
		"message": "Event berhasil ditambahkan!",
		"event":   created,
	})
}

func (handler *EventHandler) handleUpdateEvent(w http.ResponseWriter, r *http.Request, id int) {
	if id == 0 {
		utils.RespondError(w, "ID event wajib diisi", http.StatusBadRequest)
		return
	}

	var event models.Event
	if err := json.NewDecoder(r.Body).Decode(&event); err != nil {
		utils.RespondError(w, "Data tidak valid", http.StatusBadRequest)
		return
	}

	updated, err := handler.usecase.UpdateEvent(id, event)
	if err != nil {
		respondUsecaseError(w, err, "Gagal memperbarui event")
		return
	}

	w.WriteHeader(http.StatusOK)
	utils.RespondJSON(w, map[string]any{
		"message": "Event berhasil diperbarui!",
		"event":   updated,
	})
}

func (handler *EventHandler) handleDeleteEvent(w http.ResponseWriter, id int) {
	if id == 0 {
		utils.RespondError(w, "ID event wajib diisi", http.StatusBadRequest)
		return
	}

	if err := handler.usecase.DeleteEvent(id); err != nil {
		respondUsecaseError(w, err, "Gagal menghapus event")
		return
	}

	w.WriteHeader(http.StatusOK)
	utils.RespondJSON(w, map[string]string{"message": "Event berhasil dihapus!"})
}

func parseEventID(path string) (int, error) {
	const prefix = "/api/events/"
	if len(path) <= len(prefix) {
		return 0, nil
	}

	return strconv.Atoi(path[len(prefix):])
}

func respondUsecaseError(w http.ResponseWriter, err error, fallback string) {
	var validationErr usecase.ValidationError
	switch {
	case errors.As(err, &validationErr):
		utils.RespondError(w, validationErr.Message, http.StatusBadRequest)
	case errors.Is(err, usecase.ErrNotFound):
		utils.RespondError(w, "Event tidak ditemukan", http.StatusNotFound)
	case errors.Is(err, usecase.ErrUnavailable):
		utils.RespondError(w, "Database belum terhubung. Pastikan MySQL aktif dan konfigurasi database benar.", http.StatusServiceUnavailable)
	default:
		log.Printf("%s: %v", fallback, err)
		utils.RespondError(w, fallback, http.StatusInternalServerError)
	}
}

func setJSONHeaders(w http.ResponseWriter) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
	w.Header().Set("Content-Type", "application/json")
}
