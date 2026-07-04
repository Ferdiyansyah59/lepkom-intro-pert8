package usecase

import (
	"errors"
	"strings"
	"time"

	"pert8_intro/models"
	"pert8_intro/repository"
)

var (
	ErrNotFound    = errors.New("event not found")
	ErrUnavailable = errors.New("event usecase unavailable")
)

type ValidationError struct {
	Message string
}

func (err ValidationError) Error() string {
	return err.Message
}

type EventUsecase interface {
	GetEvents() ([]models.Event, error)
	GetEventByID(id int) (*models.Event, error)
	CreateEvent(event models.Event) (*models.Event, error)
	UpdateEvent(id int, event models.Event) (*models.Event, error)
	DeleteEvent(id int) error
}

type eventUsecase struct {
	repo repository.EventRepository
}

func NewEventUsecase(repo repository.EventRepository) EventUsecase {
	return &eventUsecase{repo: repo}
}

func (uc *eventUsecase) GetEvents() ([]models.Event, error) {
	events, err := uc.repo.FindAll()
	return events, mapRepositoryError(err)
}

func (uc *eventUsecase) GetEventByID(id int) (*models.Event, error) {
	event, err := uc.repo.FindByID(id)
	return event, mapRepositoryError(err)
}

func (uc *eventUsecase) CreateEvent(event models.Event) (*models.Event, error) {
	prepared, err := prepareEvent(event, true)
	if err != nil {
		return nil, err
	}

	if err := uc.repo.Create(&prepared); err != nil {
		return nil, mapRepositoryError(err)
	}

	return &prepared, nil
}

func (uc *eventUsecase) UpdateEvent(id int, event models.Event) (*models.Event, error) {
	prepared, err := prepareEvent(event, false)
	if err != nil {
		return nil, err
	}

	if err := uc.repo.Update(id, &prepared); err != nil {
		return nil, mapRepositoryError(err)
	}

	prepared.ID = id
	return &prepared, nil
}

func (uc *eventUsecase) DeleteEvent(id int) error {
	err := uc.repo.Delete(id)
	return mapRepositoryError(err)
}

func mapRepositoryError(err error) error {
	if errors.Is(err, repository.ErrNotFound) {
		return ErrNotFound
	}
	if errors.Is(err, repository.ErrUnavailable) {
		return ErrUnavailable
	}
	return err
}

func prepareEvent(event models.Event, isCreate bool) (models.Event, error) {
	event.Title = strings.TrimSpace(event.Title)
	event.Organizer = strings.TrimSpace(event.Organizer)
	event.Description = strings.TrimSpace(event.Description)
	event.Location = strings.TrimSpace(event.Location)
	event.ImageURL = strings.TrimSpace(event.ImageURL)
	event.Status = strings.TrimSpace(event.Status)

	if event.Title == "" {
		return event, ValidationError{Message: "Title tidak boleh kosong"}
	}
	if event.Organizer == "" {
		return event, ValidationError{Message: "Organizer tidak boleh kosong"}
	}
	if event.Location == "" {
		return event, ValidationError{Message: "Location tidak boleh kosong"}
	}
	if event.Date.IsZero() {
		return event, ValidationError{Message: "Tanggal event tidak boleh kosong"}
	}

	if event.Status == "" {
		event.Status = "draft"
	}
	if event.Capacity < 1 {
		event.Capacity = 1
	}
	if event.Price < 0 {
		event.Price = 0
	}

	now := time.Now()
	if isCreate {
		event.CreatedAt = now
	}
	event.UpdatedAt = now

	return event, nil
}
