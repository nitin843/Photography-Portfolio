-- =============================================
-- Boundless Moments Photography Portfolio
-- PostgreSQL Database Schema
-- =============================================

-- Drop existing tables if they exist (for fresh setup)
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS portfolio_items CASCADE;
DROP TABLE IF EXISTS gallery_images CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS testimonials CASCADE;
DROP TABLE IF EXISTS site_settings CASCADE;
DROP TABLE IF EXISTS admin_users CASCADE;
DROP TABLE IF EXISTS session_logs CASCADE;

-- =============================================
-- Admin Users Table
-- =============================================
CREATE TABLE admin_users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    role VARCHAR(20) DEFAULT 'admin',
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Portfolio Items Table
-- =============================================
CREATE TABLE portfolio_items (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    thumbnail_url VARCHAR(500),
    client_name VARCHAR(100),
    project_date DATE,
    location VARCHAR(200),
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Gallery Images Table
-- =============================================
CREATE TABLE gallery_images (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200),
    description TEXT,
    category VARCHAR(50),
    image_url VARCHAR(500) NOT NULL,
    thumbnail_url VARCHAR(500),
    alt_text VARCHAR(200),
    tags TEXT[],
    views_count INT DEFAULT 0,
    likes_count INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    display_order INT DEFAULT 0,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Contact Messages Table
-- =============================================
CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    sender_name VARCHAR(100) NOT NULL,
    sender_email VARCHAR(100) NOT NULL,
    sender_phone VARCHAR(20),
    service_type VARCHAR(50),
    preferred_date DATE,
    subject VARCHAR(200),
    message TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'unread',
    is_starred BOOLEAN DEFAULT FALSE,
    admin_notes TEXT,
    replied_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Services Table
-- =============================================
CREATE TABLE services (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    starting_price DECIMAL(10, 2),
    features TEXT[],
    is_active BOOLEAN DEFAULT TRUE,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Testimonials Table
-- =============================================
CREATE TABLE testimonials (
    id SERIAL PRIMARY KEY,
    client_name VARCHAR(100) NOT NULL,
    client_title VARCHAR(100),
    client_image VARCHAR(500),
    testimonial_text TEXT NOT NULL,
    rating INT DEFAULT 5,
    service_type VARCHAR(50),
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Site Settings Table
-- =============================================
CREATE TABLE site_settings (
    id SERIAL PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    setting_type VARCHAR(20) DEFAULT 'text',
    description VARCHAR(255),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Session Logs Table (for security)
-- =============================================
CREATE TABLE session_logs (
    id SERIAL PRIMARY KEY,
    admin_id INT REFERENCES admin_users(id),
    action VARCHAR(100),
    ip_address VARCHAR(45),
    user_agent TEXT,
    details JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Create Indexes for Better Performance
-- =============================================
CREATE INDEX idx_portfolio_category ON portfolio_items(category);
CREATE INDEX idx_portfolio_featured ON portfolio_items(is_featured);
CREATE INDEX idx_gallery_category ON gallery_images(category);
CREATE INDEX idx_messages_status ON messages(status);
CREATE INDEX idx_messages_created ON messages(created_at DESC);
CREATE INDEX idx_testimonials_featured ON testimonials(is_featured);

-- =============================================
-- Insert Default Admin User (password: admin123)
-- =============================================
INSERT INTO admin_users (username, email, password_hash, full_name, role) VALUES
('admin', 'admin@boundlessmoments.com', '$2a$10$rIC/7Y7Kq2P6P7j5YU7K3OQhKz0k5hKqE7J7LxJ3mV6qL2Xo7Z3Gy', 'System Administrator', 'super_admin');

-- =============================================
-- Insert Default Site Settings
-- =============================================
INSERT INTO site_settings (setting_key, setting_value, setting_type, description) VALUES
('site_title', 'Boundless Moments', 'text', 'Website title'),
('site_tagline', 'Capturing Life''s Most Precious Moments', 'text', 'Website tagline'),
('contact_email', 'hello@boundlessmoments.com', 'email', 'Primary contact email'),
('contact_phone', '+1 (555) 123-4567', 'text', 'Primary contact phone'),
('address', '123 Photography Lane, Creative District, New York, NY 10001', 'textarea', 'Studio address'),
('working_hours', 'Mon - Fri: 9:00 AM - 6:00 PM, Sat: 10:00 AM - 4:00 PM', 'text', 'Business hours'),
('facebook_url', 'https://facebook.com/boundlessmoments', 'url', 'Facebook page URL'),
('instagram_url', 'https://instagram.com/boundlessmoments', 'url', 'Instagram profile URL'),
('twitter_url', 'https://twitter.com/boundlessmoments', 'url', 'Twitter profile URL'),
('pinterest_url', 'https://pinterest.com/boundlessmoments', 'url', 'Pinterest profile URL'),
('linkedin_url', 'https://linkedin.com/company/boundlessmoments', 'url', 'LinkedIn page URL'),
('about_text', 'We are a team of passionate photographers with years of experience in capturing life''s most beautiful moments.', 'textarea', 'About section text'),
('hero_image', 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=1920', 'url', 'Hero background image');

-- =============================================
-- Insert Sample Portfolio Items
-- =============================================
INSERT INTO portfolio_items (title, description, category, image_url, client_name, project_date, location, is_featured) VALUES
('Sarah & John''s Wedding', 'A beautiful summer wedding at the countryside estate with over 200 guests.', 'wedding', 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800', 'Sarah & John Miller', '2025-06-15', 'Countryside Estate, NY', TRUE),
('Studio Portraits', 'Professional studio portrait session with creative lighting techniques.', 'portrait', 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800', 'Emily Watson', '2025-05-20', 'Boundless Studio, NY', TRUE),
('Tech Summit 2025', 'Corporate photography for the annual technology summit with 500+ attendees.', 'event', 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800', 'TechCorp Inc.', '2025-04-10', 'Convention Center, NY', TRUE),
('Mountain Sunrise', 'Breathtaking landscape photography capturing the golden hour at the mountains.', 'nature', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', NULL, '2025-03-05', 'Rocky Mountains, CO', TRUE),
('Beach Wedding', 'Romantic sunset beach wedding ceremony with intimate gathering.', 'wedding', 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800', 'Michael & Lisa Chen', '2025-02-14', 'Malibu Beach, CA', FALSE),
('Executive Headshots', 'Professional corporate headshots for the executive team.', 'portrait', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800', 'Fortune 500 Company', '2025-01-25', 'Corporate Office, NY', FALSE);

-- =============================================
-- Insert Sample Gallery Images
-- =============================================
INSERT INTO gallery_images (title, category, image_url, alt_text, tags) VALUES
('Misty Mountains', 'nature', 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800', 'Mountain landscape at sunrise', ARRAY['nature', 'landscape', 'mountains']),
('Wedding Bouquet', 'wedding', 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800', 'Bridal bouquet close-up', ARRAY['wedding', 'flowers', 'bridal']),
('Fashion Portrait', 'portrait', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800', 'Professional fashion portrait', ARRAY['portrait', 'fashion', 'studio']),
('Concert Night', 'event', 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800', 'Live concert photography', ARRAY['event', 'concert', 'music']),
('Green Valley', 'nature', 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800', 'Lush green valley landscape', ARRAY['nature', 'landscape', 'green']),
('Urban Portrait', 'portrait', 'https://images.unsplash.com/photo-1529636798458-92182e662485?w=800', 'City urban portrait session', ARRAY['portrait', 'urban', 'city']),
('Garden Wedding', 'wedding', 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=800', 'Beautiful garden wedding ceremony', ARRAY['wedding', 'garden', 'outdoor']),
('Sunset Lake', 'nature', 'https://images.unsplash.com/photo-1504198453319-5ce911bafcde?w=800', 'Serene lake at sunset', ARRAY['nature', 'sunset', 'lake']);

-- =============================================
-- Insert Sample Services
-- =============================================
INSERT INTO services (name, description, icon, starting_price, features, display_order) VALUES
('Wedding Photography', 'Capturing your special day with elegance and emotion. Full-day coverage, engagement shoots, and beautifully edited albums.', 'fa-heart', 2500.00, ARRAY['Full-day coverage', 'Engagement shoot', '500+ edited photos', 'Online gallery', 'Wedding album'], 1),
('Portrait Sessions', 'Professional portraits for individuals, families, and corporate headshots. Studio or location-based shoots available.', 'fa-user', 300.00, ARRAY['1-2 hour session', '20+ edited photos', 'Multiple outfit changes', 'Digital delivery', 'Print options'], 2),
('Event Coverage', 'Corporate events, parties, conferences, and special occasions documented with a professional touch.', 'fa-calendar-alt', 800.00, ARRAY['4-8 hour coverage', '200+ edited photos', 'Same-day previews', 'Online gallery', 'Commercial license'], 3),
('Commercial Photography', 'Product photography, brand shoots, and marketing materials that make your business stand out.', 'fa-store', 500.00, ARRAY['Product shots', 'Brand imagery', 'High-resolution files', 'Commercial license', 'Quick turnaround'], 4);

-- =============================================
-- Insert Sample Testimonials
-- =============================================
INSERT INTO testimonials (client_name, client_title, client_image, testimonial_text, rating, service_type, is_featured) VALUES
('Emily Johnson', 'Wedding Client', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100', 'Boundless Moments captured our wedding day perfectly! Every photo tells a story, and we couldn''t be happier with the results. Their attention to detail and ability to capture candid moments was exceptional.', 5, 'wedding', TRUE),
('Michael Chen', 'Corporate Client', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100', 'Professional, creative, and incredibly talented. Our corporate event photos exceeded all expectations! The team was unobtrusive yet captured every important moment.', 5, 'event', TRUE),
('Sarah Williams', 'Portrait Client', 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=100', 'The family portraits they took are now treasured memories. Their attention to detail is remarkable! They made everyone feel comfortable and the results were stunning.', 5, 'portrait', TRUE);

-- =============================================
-- Insert Sample Messages
-- =============================================
INSERT INTO messages (sender_name, sender_email, sender_phone, service_type, preferred_date, subject, message, status) VALUES
('John Doe', 'john.doe@email.com', '+1 555-123-4567', 'wedding', '2026-03-15', 'Wedding Photography Inquiry', 'Hi, I''m interested in booking your services for my wedding on March 15th. We are expecting around 150 guests and the ceremony will be at St. Patrick''s Church. Could you please send me your wedding packages and availability?', 'unread'),
('Jane Smith', 'jane.smith@company.com', '+1 555-987-6543', 'event', '2026-02-20', 'Corporate Event Coverage', 'Our company is hosting an annual gala and we need professional photography coverage. The event will be on February 20th at the Grand Ballroom Hotel. Please let us know your availability and pricing for corporate events.', 'unread'),
('Robert Brown', 'robert.brown@email.com', '+1 555-456-7890', 'portrait', '2026-02-01', 'Family Portrait Session', 'We would like to schedule a family portrait session for 6 people. We prefer an outdoor location if possible. What dates do you have available in early February?', 'read');
