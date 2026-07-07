-- ============================================================
-- Community Dashboard v2 - Database Schema
-- MySQL Database Schema for Devotee Management System
-- ============================================================

-- ============================================================
-- Table: diksha_guru
-- Purpose: Lookup table for diksha guru names
-- ============================================================
CREATE TABLE `diksha_guru` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_diksha_guru_name (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: center
-- Purpose: Stores center information (temple/voice/bace)
-- Enum Mapping (Frontend): temple-1, voice-2, bace-3
-- ============================================================
CREATE TABLE `center` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `type_id` INT NOT NULL COMMENT 'Enum: 1=temple, 2=voice, 3=bace',
  `name` VARCHAR(255) NOT NULL,
  `address` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_center_type (`type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: devotee
-- Purpose: Main table for devotee authentication and basic info
-- Gender Enum (Frontend): 1=Male, 2=Female, 3=Other
-- Temple Enum (Frontend): 1=ISKCON Prayagraj, 2=ISKCON Varanasi, 3=Other
-- Community Type Enum (Frontend): 1=voice, 2=bace, 3=temple iyf, 4=brahmachari, 5=congregation, 6=kids & teens
-- ============================================================
CREATE TABLE `devotee` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `uuid` VARCHAR(36) NOT NULL UNIQUE COMMENT 'Unique identifier for devotee',
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL COMMENT 'Hashed password',
  `gender_id` INT NOT NULL COMMENT 'Enum: 1=Male, 2=Female, 3=Other',
  `mentor_id` INT NULL COMMENT 'Self-referencing FK to mentor devotee',
  `center_id` INT NOT NULL,
  `temple_id` INT NOT NULL COMMENT 'Enum: 1=ISKCON Prayagraj, 2=ISKCON Varanasi, 3=Other',
  `role` INT NOT NULL COMMENT 'Enum: 1=Devotee, 2=Mentor, 3=Admin',
  `community_type_id` INT NOT NULL COMMENT 'Enum: 1=VOICE, 2=BACE, 3=Temple IYF, 4=Brahmachari, 5=Congregation, 6=Kids & Teens',
  `reset_token` VARCHAR(255) NULL COMMENT 'Forget Password reset token',
  `reset_token_expires` DATETIME NULL COMMENT 'Reset token expiration time',
  `deleted_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Foreign Keys
  CONSTRAINT `fk_devotee_mentor` 
    FOREIGN KEY (`mentor_id`) 
    REFERENCES `devotee` (`id`) 
    ON DELETE SET NULL 
    ON UPDATE CASCADE,
  
  CONSTRAINT `fk_devotee_center` 
    FOREIGN KEY (`center_id`) 
    REFERENCES `center` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: address
-- Purpose: Stores devotee address information
-- ============================================================
CREATE TABLE `address` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `devotee_id` INT NOT NULL,
  `house_no` VARCHAR(100) NOT NULL,
  `street` VARCHAR(255) NOT NULL,
  `town_city` VARCHAR(255) COMMENT 'Town or City',
  `district` VARCHAR(255) NOT NULL,
  `state` VARCHAR(255) NOT NULL,
  `country` VARCHAR(255) NOT NULL,
  `pincode` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Foreign Keys
  CONSTRAINT `fk_address_devotee` 
    FOREIGN KEY (`devotee_id`) 
    REFERENCES `devotee` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: devotee_info
-- Purpose: Detailed devotee information and documents
-- Type Enum (Frontend): 1=nakula, 2=arjuna, 3=bheema, 4=yudhistir, 5=graduate, 
--                       6=current prerna, 7=graduate prerna, 8=well wisher, 9=disconnected
-- Education Background Options: 10th school, 12th school, graduation, post graduation
-- ============================================================
CREATE TABLE `devotee_info` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `devotee_id` INT NOT NULL COMMENT 'Foreign key to devotee table',
  `full_legal_name` VARCHAR(255) NOT NULL,
  `initiated_name` VARCHAR(255) NULL,
  `type` INT NULL COMMENT 'Enum: 1=nakula, 2=arjuna, 3=bheema, 4=yudhistir, 5=graduate, 6=current prerna, 7=graduate prerna, 8=well wisher, 9=disconnected',
  `diksha_guru_id` INT NULL,
  `dob` DATE NOT NULL COMMENT 'Date of Birth',
  `photo_url` TEXT NULL COMMENT 'S3 URL for photo',
  `contact_no` VARCHAR(20) NOT NULL,
  `whatsapp_no` VARCHAR(20) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `address_id` INT NULL,
  
  -- Document fields (nullable based on devotee category)
  `aadhar_no` VARCHAR(20) NULL,
  `aadhar_front_url` TEXT NULL,
  `aadhar_back_url` TEXT NULL,
  `pan_card_no` VARCHAR(20) NULL,
  `pan_card_front_url` TEXT NULL,
  
  -- Professional/Education info
  `occupation` VARCHAR(255) NULL,
  `education_background` VARCHAR(100) NOT NULL,
  
  -- Emergency contact (stored as JSON)
  `emergency_contact_details` JSON NOT NULL COMMENT 'JSON with keys: name, phone_no, relationship',
  
  -- Timestamps
  `deleted_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Foreign Keys
  CONSTRAINT `fk_devotee_info_devotee` 
    FOREIGN KEY (`devotee_id`) 
    REFERENCES `devotee` (`id`) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE,
  
  CONSTRAINT `fk_devotee_info_diksha_guru` 
    FOREIGN KEY (`diksha_guru_id`) 
    REFERENCES `diksha_guru` (`id`) 
    ON DELETE SET NULL 
    ON UPDATE CASCADE,
  
  CONSTRAINT `fk_devotee_info_address` 
    FOREIGN KEY (`address_id`) 
    REFERENCES `address` (`id`) 
    ON DELETE SET NULL 
    ON UPDATE CASCADE,
    
  -- Unique constraint to ensure one-to-one relationship
  UNIQUE KEY `uk_devotee_info_devotee` (`devotee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample diksha gurus
INSERT INTO `diksha_guru` (`name`) VALUES 
('HH Radhanath Swami Maharaj'),
('HH Bhakti Charu Swami Maharaj'),
('HH Gopal Krishna Goswami Maharaj'),
('HH Jayapataka Swami Maharaj'),
('HH Radha Govind Swami Maharaj'),
('HH Bhakti Prema Swami Maharaj'),
('HH Haldiram Swami Maharaj'),
('HDG A.C. Bhaktivedanta Swami Maharaj');


-- Insert sample centers
INSERT INTO `center` (`type_id`, `name`, `address`) VALUES 
(1, 'ISKCON Prayagraj', 'Prayagraj, Uttar Pradesh'),
(1, 'ISKCON Varanasi', 'Varanasi, Uttar Pradesh'),
(2, 'Govindpur VOICE Center', 'Govindpur, Prayagraj'),
(3, 'BACE Center', 'Prayagraj, Uttar Pradesh');

-- ============================================================
-- Table: contact_us
-- Purpose: Stores contact form submissions from landing page
-- ============================================================
CREATE TABLE `contact_us` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `subject` VARCHAR(500) NOT NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('new', 'read', 'replied', 'closed') DEFAULT 'new',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_contact_status (`status`),
  INDEX idx_contact_created (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;