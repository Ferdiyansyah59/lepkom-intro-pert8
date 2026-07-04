package repository

import (
	"errors"

	"pert8_intro/models"
)

var (
	ErrNotFound    = errors.New("event not found")
	ErrUnavailable = errors.New("event repository unavailable")
)

type EventRepository interface {
	FindAll() ([]models.Event, error)
	FindByID(id int) (*models.Event, error)
	Create(event *models.Event) error
	Update(id int, event *models.Event) error
	Delete(id int) error
}
