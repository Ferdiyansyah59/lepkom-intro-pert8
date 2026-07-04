package usecase

import (
	"errors"
	"testing"
	"time"

	"pert8_intro/models"
)

type fakeEventRepository struct {
	createdEvent *models.Event
	createErr    error
}

func (repo *fakeEventRepository) FindAll() ([]models.Event, error) {
	return nil, nil
}

func (repo *fakeEventRepository) FindByID(id int) (*models.Event, error) {
	return nil, nil
}

func (repo *fakeEventRepository) Create(event *models.Event) error {
	event.ID = 99
	copy := *event
	repo.createdEvent = &copy
	return repo.createErr
}

func (repo *fakeEventRepository) Update(id int, event *models.Event) error {
	return nil
}

func (repo *fakeEventRepository) Delete(id int) error {
	return nil
}

func TestCreateEventRejectsMissingRequiredFields(t *testing.T) {
	repo := &fakeEventRepository{}
	uc := NewEventUsecase(repo)

	_, err := uc.CreateEvent(models.Event{
		Title:     "   ",
		Organizer: "Komunitas",
		Date:      time.Date(2026, 8, 15, 9, 0, 0, 0, time.UTC),
		Location:  "Jakarta",
	})

	if err == nil {
		t.Fatal("expected validation error, got nil")
	}

	var validationErr ValidationError
	if !errors.As(err, &validationErr) {
		t.Fatalf("expected ValidationError, got %T", err)
	}

	if repo.createdEvent != nil {
		t.Fatal("repository should not be called when validation fails")
	}
}

func TestCreateEventAppliesDefaultsAndTrimsInput(t *testing.T) {
	repo := &fakeEventRepository{}
	uc := NewEventUsecase(repo)

	created, err := uc.CreateEvent(models.Event{
		Title:       "  Tech Meetup  ",
		Organizer:   "  Dev Jakarta  ",
		Description: "  Diskusi backend  ",
		Date:        time.Date(2026, 8, 15, 9, 0, 0, 0, time.UTC),
		Location:    "  Jakarta  ",
		Status:      "",
		Capacity:    0,
	})

	if err != nil {
		t.Fatalf("expected nil error, got %v", err)
	}

	if created.ID != 99 {
		t.Fatalf("expected created ID 99, got %d", created.ID)
	}

	if repo.createdEvent.Title != "Tech Meetup" {
		t.Fatalf("expected trimmed title, got %q", repo.createdEvent.Title)
	}

	if repo.createdEvent.Organizer != "Dev Jakarta" {
		t.Fatalf("expected trimmed organizer, got %q", repo.createdEvent.Organizer)
	}

	if repo.createdEvent.Description != "Diskusi backend" {
		t.Fatalf("expected trimmed description, got %q", repo.createdEvent.Description)
	}

	if repo.createdEvent.Location != "Jakarta" {
		t.Fatalf("expected trimmed location, got %q", repo.createdEvent.Location)
	}

	if repo.createdEvent.Status != "draft" {
		t.Fatalf("expected default status draft, got %q", repo.createdEvent.Status)
	}

	if repo.createdEvent.Capacity != 1 {
		t.Fatalf("expected default capacity 1, got %d", repo.createdEvent.Capacity)
	}

	if repo.createdEvent.CreatedAt.IsZero() {
		t.Fatal("expected CreatedAt to be set")
	}

	if repo.createdEvent.UpdatedAt.IsZero() {
		t.Fatal("expected UpdatedAt to be set")
	}
}
