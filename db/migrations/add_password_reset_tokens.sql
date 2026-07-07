-- ============================================================
-- Migration: Add Password Reset Token Fields
-- Date: 2024
-- Description: Adds reset_token and reset_token_expires columns 
--              to devotee table for forgot password functionality
-- ============================================================

-- Add reset token columns to devotee table
ALTER TABLE `devotee` 
ADD COLUMN `reset_token` VARCHAR(255) NULL COMMENT 'Password reset token' AFTER `community_type_id`,
ADD COLUMN `reset_token_expires` DATETIME NULL COMMENT 'Reset token expiration time' AFTER `reset_token`;

-- Add index for faster token lookups
CREATE INDEX idx_reset_token ON devotee(reset_token);

-- Verify the columns were added
DESCRIBE devotee;

