-- ResolveNow Database Initialization Script
-- Creates separate databases for each microservice

CREATE DATABASE resolvenow_auth;
CREATE DATABASE resolvenow_complaint;
CREATE DATABASE resolvenow_assignment;
CREATE DATABASE resolvenow_notification;

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE resolvenow_auth TO postgres;
GRANT ALL PRIVILEGES ON DATABASE resolvenow_complaint TO postgres;
GRANT ALL PRIVILEGES ON DATABASE resolvenow_assignment TO postgres;
GRANT ALL PRIVILEGES ON DATABASE resolvenow_notification TO postgres;
