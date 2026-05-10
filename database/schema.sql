CREATE DATABASE IF NOT EXISTS estore_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE estore_db;

-- Spring Boot / Hibernate cree les tables automatiquement avec spring.jpa.hibernate.ddl-auto=update.
-- Ce fichier sert surtout a preparer la base si MySQL ne permet pas createDatabaseIfNotExist.
