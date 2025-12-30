-- Migration: Remove station from scope types
-- Stations are for operations management, not permissions

-- Step 1: Delete any existing user scopes with scopeType = 'station'
DELETE FROM "user_scopes" WHERE "scope_type" = 'station';

-- Step 2: Add check constraint to prevent 'station' scope type in the future
-- Note: This is handled at application level, but we ensure data consistency

-- Step 3: Update any comments/documentation in the database
-- The scope_type column should only accept 'business' or 'branch'

-- Note: No schema changes needed as scope_type is VARCHAR(20) and validation
-- is handled at the application level. This migration ensures data consistency.

