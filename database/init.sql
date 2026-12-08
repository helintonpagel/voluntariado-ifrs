/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.20-13.1.2-MariaDB, for Linux (x86_64)
--
-- Host: localhost    Database: voluntariado_ifrs_db
-- ------------------------------------------------------
-- Server version	13.1.2-MariaDB

SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT;
SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS;
SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION;
SET NAMES utf8mb4;
SET @OLD_TIME_ZONE=@@TIME_ZONE;
SET TIME_ZONE='+00:00';
SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Current Database: `voluntariado_ifrs_db`
--

CREATE DATABASE IF NOT EXISTS `voluntariado_ifrs_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `voluntariado_ifrs_db`;

--
-- Table structure for table `event_volunteers`
--

DROP TABLE IF EXISTS `event_volunteers`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `event_volunteers` (
  `event_id` int(11) NOT NULL,
  `volunteer_id` int(11) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`event_id`,`volunteer_id`),
  KEY `event_volunteers_volunteer_id_fkey` (`volunteer_id`),
  CONSTRAINT `event_volunteers_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `event_volunteers_volunteer_id_fkey` FOREIGN KEY (`volunteer_id`) REFERENCES `volunteers` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

--
-- Dumping data for table `event_volunteers`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `event_volunteers` WRITE;
ALTER TABLE `event_volunteers` DISABLE KEYS;
INSERT INTO `event_volunteers` VALUES
(1,1,'2026-12-08 01:12:01.406'),
(1,2,'2026-12-08 01:12:01.406'),
(2,1,'2026-12-08 01:12:01.406'),
(2,3,'2026-12-08 01:12:01.406'),
(3,4,'2026-12-08 01:12:01.406'),
(3,5,'2026-12-08 01:12:01.406');
ALTER TABLE `event_volunteers` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `events`
--

DROP TABLE IF EXISTS `events`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `events` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `date` datetime NOT NULL,
  `location` varchar(255) NOT NULL,
  `max_volunteers` int(11) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

--
-- Dumping data for table `events`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `events` WRITE;
ALTER TABLE `events` DISABLE KEYS;
INSERT INTO `events` VALUES
(1,'Campanha de Doação de Sangue IFRS','Ação em parceria com o Hemocentro regional para coleta e cadastro de doadores de medula.','2027-03-15 09:00:00','Ginásio de Esportes - Campus IFRS',30,'2026-12-08 01:12:01.023','2026-12-08 01:12:01.023',NULL),
(2,'Arrecadação de Alimentos Solidária','Triagem e montagem de cestas básicas destinadas a famílias em situação de vulnerabilidade.','2027-04-10 13:30:00','Saguão do Bloco A - Campus IFRS',15,'2026-12-08 01:12:01.081','2026-12-08 01:12:01.081',NULL),
(3,'Mutirão Ambiental na Trilha Ecológica','Limpeza, revitalização de placas e plantio de mudas nativas no entorno do campus.','2027-03-22 08:30:00','Área Verde / Estufa do Campus',2,'2026-12-08 01:12:01.142','2026-12-08 01:12:01.142',NULL);
ALTER TABLE `events` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(20) NOT NULL DEFAULT 'USER',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_users_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

--
-- Dumping data for table `users`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `users` WRITE;
ALTER TABLE `users` DISABLE KEYS;
INSERT INTO `users` VALUES
(1,'Administrador IFRS','admin@ifrs.edu.br','$2b$10$gkLqLVjdWpw7Nv1oDVUPVOvfZwRKlF5nN8OfcWr7ian4jHVWQCUEq','ADMIN','2026-12-08 01:12:00.844','2026-12-08 01:12:00.844',NULL),
(2,'Coordenador de Extensão','coordenador@ifrs.edu.br','$2b$10$gkLqLVjdWpw7Nv1oDVUPVOvfZwRKlF5nN8OfcWr7ian4jHVWQCUEq','USER','2026-12-08 01:12:00.939','2026-12-08 01:12:00.939',NULL);
ALTER TABLE `users` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `volunteers`
--

DROP TABLE IF EXISTS `volunteers`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `volunteers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_volunteers_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

--
-- Dumping data for table `volunteers`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `volunteers` WRITE;
ALTER TABLE `volunteers` DISABLE KEYS;
INSERT INTO `volunteers` VALUES
(1,'Ana Clara Souza','ana.souza@aluno.ifrs.edu.br','(54) 99111-2233','2026-12-08 01:12:01.203','2026-12-08 01:12:01.203',NULL),
(2,'Bruno Martins','bruno.martins@aluno.ifrs.edu.br','(54) 99222-3344','2026-12-08 01:12:01.237','2026-12-08 01:12:01.237',NULL),
(3,'Carla Mendes','carla.mendes@aluno.ifrs.edu.br','(54) 99333-4455','2026-12-08 01:12:01.297','2026-12-08 01:12:01.297',NULL),
(4,'Diego Ferreira','diego.ferreira@aluno.ifrs.edu.br','(54) 99444-5566','2026-12-08 01:12:01.347','2026-12-08 01:12:01.347',NULL),
(5,'Eduarda Lima','eduarda.lima@aluno.ifrs.edu.br','(54) 99555-6677','2026-12-08 01:12:01.382','2026-12-08 01:12:01.382',NULL);
ALTER TABLE `volunteers` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
SET TIME_ZONE=@OLD_TIME_ZONE;

SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;
SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT;
SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS;
SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed on 2026-12-07 22:12:12
