CREATE DATABASE IF NOT EXISTS event_management_npm;
USE event_management_npm;

CREATE TABLE IF NOT EXISTS events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    organizer VARCHAR(255) NOT NULL,
    description TEXT,
    date DATETIME NOT NULL,
    location VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    capacity INT NOT NULL DEFAULT 0,
    image_url VARCHAR(500),
    status ENUM('draft', 'published', 'cancelled', 'completed') DEFAULT 'draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_date (date),
    INDEX idx_status (status),
    INDEX idx_organizer (organizer)
);

INSERT INTO events (title, organizer, description, date, location, price, capacity, image_url, status)
SELECT 'Tech Conference 2026', 'TechCorp', 'Annual technology conference featuring latest innovations in AI and Web Development', '2026-08-15 09:00:00', 'Jakarta Convention Center', 500000.00, 500, 'https://dce.telkomuniversity.ac.id/wp-content/uploads/2024/03/standard-quality-control-concept-m-scaled.jpg', 'published'
WHERE NOT EXISTS (SELECT 1 FROM events WHERE title = 'Tech Conference 2026');

INSERT INTO events (title, organizer, description, date, location, price, capacity, image_url, status)
SELECT 'Music Festival Jakarta', 'EventPro', 'Three-day music festival featuring local and international artists', '2026-09-20 18:00:00', 'Gelora Bung Karno Stadium', 750000.00, 10000, 'https://awsimages.detik.net.id/community/media/visual/2019/08/09/779792d0-0011-43b8-80b3-9828b13ce1f7.jpeg', 'published'
WHERE NOT EXISTS (SELECT 1 FROM events WHERE title = 'Music Festival Jakarta');

INSERT INTO events (title, organizer, description, date, location, price, capacity, image_url, status)
SELECT 'Startup Pitch Competition', 'Innovation Hub', 'Competition for early-stage startups to pitch their ideas to investors', '2026-07-10 10:00:00', 'Coworking Space Central', 250000.00, 100, 'https://tangselxpress.com/wp-content/uploads/2023/07/drakor-e1690038046529-667x375.jpg', 'draft'
WHERE NOT EXISTS (SELECT 1 FROM events WHERE title = 'Startup Pitch Competition');
