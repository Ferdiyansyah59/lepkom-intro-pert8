package repository

import (
	"database/sql"
	"errors"

	"pert8_intro/models"
)

type MySQLEventRepository struct {
	db *sql.DB
}

func NewMySQLEventRepository(db *sql.DB) *MySQLEventRepository {
	return &MySQLEventRepository{db: db}
}

func (repo *MySQLEventRepository) FindAll() ([]models.Event, error) {
	if repo.db == nil {
		return nil, ErrUnavailable
	}

	rows, err := repo.db.Query(`
		SELECT id, title, organizer, COALESCE(description, ''), date, location,
		       price, capacity, COALESCE(image_url, ''), status, created_at, updated_at
		FROM events ORDER BY date ASC`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	events := make([]models.Event, 0)
	for rows.Next() {
		event, err := scanEvent(rows)
		if err != nil {
			return nil, err
		}
		events = append(events, event)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return events, nil
}

func (repo *MySQLEventRepository) FindByID(id int) (*models.Event, error) {
	if repo.db == nil {
		return nil, ErrUnavailable
	}

	row := repo.db.QueryRow(`
		SELECT id, title, organizer, COALESCE(description, ''), date, location,
		       price, capacity, COALESCE(image_url, ''), status, created_at, updated_at
		FROM events WHERE id = ?`, id)

	event, err := scanEvent(row)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}

	return &event, nil
}

func (repo *MySQLEventRepository) Create(event *models.Event) error {
	if repo.db == nil {
		return ErrUnavailable
	}

	result, err := repo.db.Exec(`
		INSERT INTO events (title, organizer, description, date, location,
		                   price, capacity, image_url, status, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		event.Title, event.Organizer, event.Description, event.Date, event.Location,
		event.Price, event.Capacity, event.ImageURL, event.Status, event.CreatedAt, event.UpdatedAt)
	if err != nil {
		return err
	}

	id, err := result.LastInsertId()
	if err == nil {
		event.ID = int(id)
	}

	return nil
}

func (repo *MySQLEventRepository) Update(id int, event *models.Event) error {
	if repo.db == nil {
		return ErrUnavailable
	}

	result, err := repo.db.Exec(`
		UPDATE events SET title=?, organizer=?, description=?, date=?, location=?,
		                 price=?, capacity=?, image_url=?, status=?, updated_at=?
		WHERE id=?`,
		event.Title, event.Organizer, event.Description, event.Date, event.Location,
		event.Price, event.Capacity, event.ImageURL, event.Status, event.UpdatedAt, id)
	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rowsAffected == 0 {
		return ErrNotFound
	}

	return nil
}

func (repo *MySQLEventRepository) Delete(id int) error {
	if repo.db == nil {
		return ErrUnavailable
	}

	result, err := repo.db.Exec("DELETE FROM events WHERE id=?", id)
	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rowsAffected == 0 {
		return ErrNotFound
	}

	return nil
}

type eventScanner interface {
	Scan(dest ...any) error
}

func scanEvent(scanner eventScanner) (models.Event, error) {
	var event models.Event
	err := scanner.Scan(
		&event.ID,
		&event.Title,
		&event.Organizer,
		&event.Description,
		&event.Date,
		&event.Location,
		&event.Price,
		&event.Capacity,
		&event.ImageURL,
		&event.Status,
		&event.CreatedAt,
		&event.UpdatedAt,
	)
	return event, err
}
