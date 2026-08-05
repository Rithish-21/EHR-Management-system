-- Create the Database
CREATE DATABASE IF NOT EXISTS EHR_System;
USE EHR_System;

-- 1. Patients Table: Stores demographic and contact information
CREATE TABLE IF NOT EXISTS Patients (
    PatientID INT PRIMARY KEY AUTO_INCREMENT,
    FullName VARCHAR(100) NOT NULL,
    DateOfBirth DATE NOT NULL,
    Gender ENUM('Male', 'Female', 'Other') NOT NULL,
    PhoneNumber VARCHAR(15),
    Email VARCHAR(100) UNIQUE,
    Address TEXT,
    RegistrationDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Doctors Table: Stores physician details
CREATE TABLE IF NOT EXISTS Doctors (
    DoctorID INT PRIMARY KEY AUTO_INCREMENT,
    FullName VARCHAR(100) NOT NULL,
    Specialty VARCHAR(50) NOT NULL,
    PhoneNumber VARCHAR(15),
    Email VARCHAR(100) UNIQUE
);

-- 3. Medical Records Table: Links Patients and Doctors with clinical data
CREATE TABLE IF NOT EXISTS MedicalRecords (
    RecordID INT PRIMARY KEY AUTO_INCREMENT,
    PatientID INT,
    DoctorID INT,
    VisitDate DATE NOT NULL,
    Diagnosis TEXT NOT NULL,
    Prescription TEXT,
    Notes TEXT,
    FOREIGN KEY (PatientID) REFERENCES Patients(PatientID) ON DELETE CASCADE,
    FOREIGN KEY (DoctorID) REFERENCES Doctors(DoctorID) ON DELETE SET NULL
);

-- 4. Users Table: Handles authentication & role access control (Admin vs Patient)
CREATE TABLE IF NOT EXISTS Users (
    UserID INT PRIMARY KEY AUTO_INCREMENT,
    Email VARCHAR(100) UNIQUE NOT NULL,
    Password VARCHAR(100) NOT NULL,
    Role ENUM('Admin', 'Patient') NOT NULL,
    PatientID INT NULL,
    FOREIGN KEY (PatientID) REFERENCES Patients(PatientID) ON DELETE CASCADE
);

-- Insert Sample Data for Testing
INSERT INTO Doctors (FullName, Specialty, PhoneNumber, Email) 
VALUES ('Dr. Sarah Jenkins', 'Cardiology', '555-0198', 's.jenkins@ehr.com');

INSERT INTO Patients (FullName, DateOfBirth, Gender, PhoneNumber, Email) 
VALUES ('John Doe', '1985-06-15', 'Male', '555-0123', 'john.doe@example.com');

-- Seed Users for Authentication
INSERT INTO Users (Email, Password, Role, PatientID)
VALUES ('admin@ehr.com', 'admin123', 'Admin', NULL);

INSERT INTO Users (Email, Password, Role, PatientID)
VALUES ('john.doe@example.com', 'patient123', 'Patient', 1);
