-- MySQL dump 10.13  Distrib 5.7.33, for Win64 (x86_64)
--
-- Host: localhost    Database: db_tengkayu
-- ------------------------------------------------------
-- Server version	5.7.33

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `armada`
--

DROP TABLE IF EXISTS `armada`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `armada` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `kapasitas` smallint(5) unsigned NOT NULL,
  `sumber_kapasitas` enum('resmi_2024','nama_mirip','perkiraan','manual') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'manual',
  `agen_id` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `armada_nama_unique` (`nama`),
  KEY `armada_agen_id_foreign` (`agen_id`),
  CONSTRAINT `armada_agen_id_foreign` FOREIGN KEY (`agen_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=62 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `armada`
--

LOCK TABLES `armada` WRITE;
/*!40000 ALTER TABLE `armada` DISABLE KEYS */;
INSERT INTO `armada` VALUES (1,'SB. Tri Putri TD 2005',58,'resmi_2024',3,'2026-11-18 17:36:11','2026-11-18 17:36:12'),(2,'SB. Sadewa Sebatik II',40,'perkiraan',4,'2026-11-18 17:36:11','2026-11-18 17:36:12'),(3,'SB. Delima -10',40,'perkiraan',5,'2026-11-18 17:36:11','2026-11-18 17:36:12'),(4,'SB. Harapanku Express 03',40,'resmi_2024',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(5,'SB. Minsen Express',40,'resmi_2024',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(6,'SB. Rahayu Express IV',34,'resmi_2024',6,'2026-11-18 17:36:11','2026-11-18 17:36:12'),(7,'SB. Harapanku Express',55,'resmi_2024',7,'2026-11-18 17:36:11','2026-11-18 17:36:12'),(8,'SB. Minsen Express XI',52,'resmi_2024',8,'2026-11-18 17:36:11','2026-11-18 17:36:13'),(9,'SB. Menara Gading 02',69,'resmi_2024',7,'2026-11-18 17:36:11','2026-11-18 17:36:13'),(10,'SB. Andalas 04',53,'resmi_2024',9,'2026-11-18 17:36:11','2026-11-18 17:36:13'),(11,'SB. Andalas VII',69,'resmi_2024',9,'2026-11-18 17:36:11','2026-11-18 17:36:13'),(12,'SB. Limex Permai',55,'resmi_2024',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(13,'SB. Andalas V',53,'resmi_2024',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(14,'SB. Sinar Harapan Family',40,'nama_mirip',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(15,'SB. Borneo Indah 02',38,'resmi_2024',10,'2026-11-18 17:36:11','2026-11-18 17:36:13'),(16,'SB. Sinar Baru Express Junior',75,'resmi_2024',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(17,'SB. Andalas VI',60,'resmi_2024',9,'2026-11-18 17:36:11','2026-11-18 17:36:13'),(18,'SB. Tri Putri TD Chiclo',56,'nama_mirip',3,'2026-11-18 17:36:11','2026-11-18 17:36:13'),(19,'SB. Menara Baru Exp Junior 7',46,'resmi_2024',11,'2026-11-18 17:36:11','2026-11-18 17:36:13'),(20,'SB. Kalimantan',50,'resmi_2024',9,'2026-11-18 17:36:11','2026-11-18 17:36:13'),(21,'SB. Andalas 88',53,'perkiraan',9,'2026-11-18 17:36:11','2026-11-18 17:36:13'),(22,'SB. Anugerah Jonan',44,'resmi_2024',12,'2026-11-18 17:36:11','2026-11-18 17:36:14'),(23,'SB. Tanjung Express',53,'resmi_2024',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(24,'SB. Limex Family',62,'resmi_2024',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(25,'SB. Gembira 88',56,'nama_mirip',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(26,'SB. Limex Kaltara',78,'resmi_2024',13,'2026-11-18 17:36:11','2026-11-18 17:36:14'),(27,'SB. Sekatak AAA Express',56,'resmi_2024',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(28,'SB. Limex Manora',56,'resmi_2024',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(29,'SB. Anugerah Mandiri Exp',53,'perkiraan',12,'2026-11-18 17:36:11','2026-11-18 17:36:14'),(30,'SB. Menara Niklas',37,'resmi_2024',9,'2026-11-18 17:36:11','2026-11-18 17:36:14'),(31,'SB. Minsen Express XIII',37,'nama_mirip',8,'2026-11-18 17:36:11','2026-11-18 17:36:14'),(32,'SB. Lumba-Lumba Jaya',36,'resmi_2024',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(33,'SB. Habibie Expres',37,'perkiraan',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(34,'SB. Lestari 2',37,'perkiraan',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(35,'SB. Lestari Benuanta VIP',49,'perkiraan',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(36,'SB. Sinar Baru Express V',42,'nama_mirip',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(37,'SB. Sadewa Expres Tarakan',49,'perkiraan',4,'2026-11-18 17:36:11','2026-11-18 17:36:14'),(38,'SB. Sinar Baru Express',49,'perkiraan',14,'2026-11-18 17:36:11','2026-11-18 17:36:14'),(39,'SB. Sadewata\' 02',56,'resmi_2024',4,'2026-11-18 17:36:11','2026-11-18 17:36:14'),(40,'SB. Sadewata 01',75,'resmi_2024',4,'2026-11-18 17:36:11','2026-11-18 17:36:14'),(41,'SB. Dewa Sebakis Sakti 02',60,'resmi_2024',15,'2026-11-18 17:36:11','2026-11-18 17:36:14'),(42,'SB. Menara Sihol Niklas',60,'perkiraan',16,'2026-11-18 17:36:11','2026-11-18 17:36:14'),(43,'SB. Menara Sakay Sihol 21',60,'perkiraan',4,'2026-11-18 17:36:11','2026-11-18 17:36:14'),(44,'SB. Sinar Baru Exp Junior 2',59,'resmi_2024',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(45,'SB. Sinar Baru Express 7',60,'perkiraan',17,'2026-11-18 17:36:11','2026-11-18 17:36:15'),(46,'SB. Tri Putri Tunggal Dewi LS',64,'resmi_2024',3,'2026-11-18 17:36:11','2026-11-18 17:36:15'),(47,'SB. Minsen Express Junior',40,'resmi_2024',18,'2026-11-18 17:36:11','2026-11-18 17:36:15'),(48,'SB. Paolai Express',78,'resmi_2024',15,'2026-11-18 17:36:11','2026-11-18 17:36:15'),(49,'SB. Sadewa Benuanta 02',56,'nama_mirip',4,'2026-11-18 17:36:11','2026-11-18 17:36:15'),(50,'SB. New Harapan Baru V',41,'perkiraan',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(51,'SB. New Malinau Express 8',40,'resmi_2024',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(52,'SB. Malinau Express 88',54,'resmi_2024',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(53,'SB. Menara Baru Exp Junior 8',34,'resmi_2024',7,'2026-11-18 17:36:11','2026-11-18 17:36:15'),(54,'SB. Harapan Baru Express 03',41,'perkiraan',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(55,'SB. Harapan Baru Express',47,'resmi_2024',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(56,'SB. Menara Baru Exp Junior II',32,'resmi_2024',11,'2026-11-18 17:36:11','2026-11-18 17:36:15'),(57,'SB. Menara Indah',39,'resmi_2024',12,'2026-11-18 17:36:11','2026-11-18 17:36:15'),(58,'SB. Malinau Express VI',42,'resmi_2024',8,'2026-11-18 17:36:11','2026-11-18 17:36:15'),(59,'SB. Malinau Express 89',41,'perkiraan',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(60,'SB. Sri Eva',52,'perkiraan',4,'2026-11-18 17:36:11','2026-11-18 17:36:15'),(61,'SB. Sadewa Gemilang 01',52,'perkiraan',NULL,'2026-11-18 17:36:11','2026-11-18 17:36:11');
/*!40000 ALTER TABLE `armada` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cache` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint(20) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint(20) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `failed_jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jadwal`
--

DROP TABLE IF EXISTS `jadwal`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jadwal` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `armada_id` bigint(20) unsigned NOT NULL,
  `pelabuhan_id` bigint(20) unsigned NOT NULL,
  `waktu_berangkat` time NOT NULL,
  `waktu_tiba` time NOT NULL,
  `dermaga` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `aktif` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `jadwal_armada_id_foreign` (`armada_id`),
  KEY `jadwal_pelabuhan_id_waktu_berangkat_index` (`pelabuhan_id`,`waktu_berangkat`),
  CONSTRAINT `jadwal_armada_id_foreign` FOREIGN KEY (`armada_id`) REFERENCES `armada` (`id`),
  CONSTRAINT `jadwal_pelabuhan_id_foreign` FOREIGN KEY (`pelabuhan_id`) REFERENCES `pelabuhan` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=62 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jadwal`
--

LOCK TABLES `jadwal` WRITE;
/*!40000 ALTER TABLE `jadwal` DISABLE KEYS */;
INSERT INTO `jadwal` VALUES (1,1,1,'09:00:00','10:00:00','Dermaga 3',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(2,2,1,'10:00:00','11:00:00','Dermaga 3',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(3,3,1,'11:00:00','12:15:00','Dermaga 3',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(4,4,1,'12:00:00','13:00:00','Dermaga 3',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(5,5,1,'14:00:00','15:00:00','Dermaga 3',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(6,6,1,'15:00:00','16:00:00','Dermaga 3',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(7,7,1,'16:00:00','17:00:00','Dermaga 3',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(8,8,2,'07:00:00','08:30:00','Dermaga 1',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(9,9,2,'07:25:00','08:55:00','Dermaga 2',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(10,10,2,'07:50:00','08:30:00','Dermaga 1',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(11,11,2,'08:15:00','09:45:00','Dermaga 2',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(12,12,2,'08:40:00','10:00:00','Dermaga 1',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(13,13,2,'09:05:00','10:35:00','Dermaga 2',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(14,14,2,'09:30:00','11:00:00','Dermaga 1',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(15,15,2,'09:55:00','11:25:00','Dermaga 2',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(16,16,2,'10:20:00','11:50:00','Dermaga 1',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(17,17,2,'10:45:00','12:15:00','Dermaga 2',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(18,18,2,'11:10:00','15:40:00','Dermaga 1',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(19,19,2,'11:35:00','13:05:00','Dermaga 2',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(20,20,2,'12:00:00','13:30:00','Dermaga 1',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(21,21,2,'12:25:00','13:55:00','Dermaga 2',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(22,22,2,'12:50:00','14:20:00','Dermaga 1',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(23,23,2,'13:15:00','14:45:00','Dermaga 2',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(24,24,2,'13:40:00','15:10:00','Dermaga 1',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(25,25,2,'14:05:00','15:35:00','Dermaga 2',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(26,26,2,'14:30:00','16:00:00','Dermaga 1',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(27,27,2,'14:55:00','16:25:00','Dermaga 2',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(28,28,2,'15:20:00','16:50:00','Dermaga 1',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(29,29,2,'15:45:00','17:15:00','Dermaga 2',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(30,30,2,'16:10:00','17:30:00','Dermaga 1',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(31,31,3,'09:15:00','11:45:00','Dermaga 2',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(32,32,3,'11:30:00','13:30:00','Dermaga 2',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(33,33,3,'14:00:00','16:45:00','Dermaga 2',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(34,34,3,'15:00:00','17:00:00','Dermaga 2',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(35,35,4,'08:00:00','10:30:00','Dermaga 3',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(36,36,4,'09:30:00','12:00:00','Dermaga 3',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(37,37,4,'11:30:00','14:00:00','Dermaga 3',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(38,38,4,'12:30:00','15:00:00','Dermaga 3',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(39,39,4,'14:30:00','16:00:00','Dermaga 3',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(40,40,5,'07:15:00','10:00:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(41,41,5,'08:15:00','11:00:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(42,42,5,'09:15:00','12:30:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(43,43,5,'10:15:00','12:45:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(44,44,5,'11:15:00','14:20:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(45,45,5,'12:00:00','15:00:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(46,46,5,'13:00:00','15:30:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(47,47,5,'14:00:00','16:30:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(48,48,5,'14:30:00','17:00:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(49,49,5,'15:00:00','17:30:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(50,50,6,'07:00:00','10:00:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(51,51,6,'07:30:00','10:30:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(52,52,6,'08:30:00','11:30:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(53,53,6,'09:00:00','12:00:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(54,54,6,'10:00:00','13:00:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(55,55,6,'10:00:00','13:00:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(56,56,6,'11:00:00','14:00:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(57,57,6,'12:00:00','15:00:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(58,58,6,'13:00:00','16:00:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(59,59,6,'14:00:00','17:00:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(60,60,7,'11:00:00','14:30:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(61,61,7,'11:00:00','14:30:00','Dermaga 4',1,'2026-11-18 17:36:11','2026-11-18 17:36:11');
/*!40000 ALTER TABLE `jadwal` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` smallint(5) unsigned NOT NULL,
  `reserved_at` int(10) unsigned DEFAULT NULL,
  `available_at` int(10) unsigned NOT NULL,
  `created_at` int(10) unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `log_pemesanan`
--

DROP TABLE IF EXISTS `log_pemesanan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `log_pemesanan` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `pemesanan_id` bigint(20) unsigned NOT NULL,
  `aksi` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `keterangan` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `pengguna_id` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `log_pemesanan_pemesanan_id_foreign` (`pemesanan_id`),
  KEY `log_pemesanan_pengguna_id_foreign` (`pengguna_id`),
  CONSTRAINT `log_pemesanan_pemesanan_id_foreign` FOREIGN KEY (`pemesanan_id`) REFERENCES `pemesanan` (`id`) ON DELETE CASCADE,
  CONSTRAINT `log_pemesanan_pengguna_id_foreign` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `log_pemesanan`
--

LOCK TABLES `log_pemesanan` WRITE;
/*!40000 ALTER TABLE `log_pemesanan` DISABLE KEYS */;
INSERT INTO `log_pemesanan` VALUES (1,1,'dibuat','Pesanan online dibuat.',19,'2026-11-18 17:36:15'),(2,1,'bukti_diunggah','Bukti pembayaran diunggah.',19,'2026-11-18 17:36:15'),(3,1,'disetujui','Pembayaran diverifikasi oleh Admin Pelabuhan.',1,'2026-11-18 17:36:15'),(4,2,'dibuat','Pesanan online dibuat.',20,'2026-11-18 17:36:15'),(5,2,'bukti_diunggah','Bukti pembayaran diunggah.',20,'2026-11-18 17:36:15'),(6,3,'dibuat','Pesanan online dibuat.',21,'2026-11-18 17:36:15'),(7,3,'bukti_diunggah','Bukti pembayaran diunggah.',21,'2026-11-18 17:36:15'),(8,3,'disetujui','Pembayaran diverifikasi oleh Admin Pelabuhan.',1,'2026-11-18 17:36:15'),(9,4,'dibuat','Booking manual oleh Agen Andalas.',9,'2026-11-18 17:36:15'),(10,4,'bukti_diunggah','Bukti pembayaran diunggah.',9,'2026-11-18 17:36:15'),(11,5,'dibuat','Pesanan online dibuat.',19,'2026-11-18 17:48:19'),(12,5,'bukti_diunggah','Bukti pembayaran diunggah.',19,'2026-11-18 17:49:23'),(13,5,'disetujui','Pembayaran diverifikasi oleh Admin Pelabuhan.',1,'2026-11-18 17:50:38');
/*!40000 ALTER TABLE `log_pemesanan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `migrations` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_pengguna_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_11_18_000100_create_master_tables',1),(5,'2026_11_18_000200_create_transaksi_tables',1);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pelabuhan`
--

DROP TABLE IF EXISTS `pelabuhan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pelabuhan` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `label` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tarif` int(10) unsigned NOT NULL,
  `aktif` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `pelabuhan_nama_unique` (`nama`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pelabuhan`
--

LOCK TABLES `pelabuhan` WRITE;
/*!40000 ALTER TABLE `pelabuhan` DISABLE KEYS */;
INSERT INTO `pelabuhan` VALUES (1,'Pulau Bunyu',NULL,120000,1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(2,'Tanjung Selor',NULL,145000,1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(3,'Tideng Pale','Tideng Pale / KTT',235000,1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(4,'Sungai Nyamuk',NULL,280000,1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(5,'Nunukan',NULL,280000,1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(6,'Malinau',NULL,310000,1,'2026-11-18 17:36:11','2026-11-18 17:36:11'),(7,'Berau',NULL,370000,1,'2026-11-18 17:36:11','2026-11-18 17:36:11');
/*!40000 ALTER TABLE `pelabuhan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pembayaran`
--

DROP TABLE IF EXISTS `pembayaran`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pembayaran` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `pemesanan_id` bigint(20) unsigned NOT NULL,
  `metode` enum('transfer','qris','setoran_agen') COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_bukti` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nama_file_asli` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ukuran_file` int(10) unsigned NOT NULL,
  `mime` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('menunggu','disetujui','ditolak') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'menunggu',
  `alasan_tolak` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `diunggah_oleh` bigint(20) unsigned DEFAULT NULL,
  `diverifikasi_pada` datetime DEFAULT NULL,
  `diverifikasi_oleh` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `pembayaran_pemesanan_id_foreign` (`pemesanan_id`),
  KEY `pembayaran_diunggah_oleh_foreign` (`diunggah_oleh`),
  KEY `pembayaran_diverifikasi_oleh_foreign` (`diverifikasi_oleh`),
  KEY `pembayaran_status_index` (`status`),
  CONSTRAINT `pembayaran_diunggah_oleh_foreign` FOREIGN KEY (`diunggah_oleh`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL,
  CONSTRAINT `pembayaran_diverifikasi_oleh_foreign` FOREIGN KEY (`diverifikasi_oleh`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL,
  CONSTRAINT `pembayaran_pemesanan_id_foreign` FOREIGN KEY (`pemesanan_id`) REFERENCES `pemesanan` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pembayaran`
--

LOCK TABLES `pembayaran` WRITE;
/*!40000 ALTER TABLE `pembayaran` DISABLE KEYS */;
INSERT INTO `pembayaran` VALUES (1,1,'transfer','bukti/contoh-bukti.png','bukti_transfer.png',51200,'image/png','disetujui',NULL,19,'2026-11-19 01:36:15',1,'2026-11-18 17:36:15','2026-11-18 17:36:15'),(2,2,'qris','bukti/contoh-bukti.png','bukti_transfer.png',51200,'image/png','menunggu',NULL,20,NULL,NULL,'2026-11-18 17:36:15','2026-11-18 17:36:15'),(3,3,'transfer','bukti/contoh-bukti.png','bukti_transfer.png',51200,'image/png','disetujui',NULL,21,'2026-11-19 01:36:15',1,'2026-11-18 17:36:15','2026-11-18 17:36:15'),(4,4,'setoran_agen','bukti/contoh-bukti.png','bukti_transfer.png',51200,'image/png','menunggu',NULL,9,NULL,NULL,'2026-11-18 17:36:15','2026-11-18 17:36:15'),(5,5,'transfer','bukti/dxko9k6CS6aOKQIc7e18eK0hMSEdBtW03NXK5jDm.jpg','pelabuhan_sdf.tarakan-3297137341439060383_53068410292_7-20240207_093022.jpg',233551,'image/jpeg','disetujui',NULL,19,'2026-11-19 01:50:38',1,'2026-11-18 17:49:23','2026-11-18 17:50:38');
/*!40000 ALTER TABLE `pembayaran` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pemesanan`
--

DROP TABLE IF EXISTS `pemesanan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pemesanan` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `kode_booking` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `jadwal_id` bigint(20) unsigned NOT NULL,
  `tanggal` date NOT NULL,
  `kanal` enum('online','agen') COLLATE utf8mb4_unicode_ci NOT NULL,
  `pengguna_id` bigint(20) unsigned DEFAULT NULL,
  `dibuat_oleh` bigint(20) unsigned DEFAULT NULL,
  `nama_pemesan` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `no_hp` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `jumlah_penumpang` tinyint(3) unsigned NOT NULL,
  `jumlah_bayi` tinyint(3) unsigned NOT NULL DEFAULT '0',
  `harga_satuan` int(10) unsigned NOT NULL,
  `total_harga` int(10) unsigned NOT NULL,
  `catatan` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('menunggu_pembayaran','menunggu_verifikasi','lunas','ditolak','kedaluwarsa','dibatalkan') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'menunggu_pembayaran',
  `status_refund` enum('tidak_ada','perlu_refund','sudah_refund') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'tidak_ada',
  `batas_bayar` datetime NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `pemesanan_kode_booking_unique` (`kode_booking`),
  KEY `pemesanan_dibuat_oleh_foreign` (`dibuat_oleh`),
  KEY `pemesanan_jadwal_id_tanggal_status_index` (`jadwal_id`,`tanggal`,`status`),
  KEY `pemesanan_pengguna_id_status_index` (`pengguna_id`,`status`),
  CONSTRAINT `pemesanan_dibuat_oleh_foreign` FOREIGN KEY (`dibuat_oleh`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL,
  CONSTRAINT `pemesanan_jadwal_id_foreign` FOREIGN KEY (`jadwal_id`) REFERENCES `jadwal` (`id`),
  CONSTRAINT `pemesanan_pengguna_id_foreign` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pemesanan`
--

LOCK TABLES `pemesanan` WRITE;
/*!40000 ALTER TABLE `pemesanan` DISABLE KEYS */;
INSERT INTO `pemesanan` VALUES (1,'TKY-261120-0458',8,'2026-11-20','online',19,NULL,'Andi Saputra','uji.8482f3e3@lokal.test',NULL,2,0,145000,290000,NULL,'lunas','tidak_ada','2026-11-19 01:46:15','2026-11-18 17:36:15','2026-11-18 17:36:15'),(2,'TKY-261120-1203',1,'2026-11-20','online',20,NULL,'Budi Hartono','budi.hartono@contoh.test',NULL,1,0,120000,120000,NULL,'menunggu_verifikasi','tidak_ada','2026-11-19 01:46:15','2026-11-18 17:36:15','2026-11-18 17:36:15'),(3,'TKY-261119-7711',30,'2026-11-19','online',21,NULL,'Rina Marlina','rina.marlina@contoh.test',NULL,3,1,145000,435000,NULL,'lunas','tidak_ada','2026-11-19 01:46:15','2026-11-18 17:36:15','2026-11-18 17:36:15'),(4,'TKY-261129-5520',11,'2026-11-29','agen',NULL,9,'Hasan Basri',NULL,'0813-0000-5520',2,0,145000,290000,NULL,'menunggu_verifikasi','tidak_ada','2026-11-19 21:36:15','2026-11-18 17:36:15','2026-11-18 17:36:15'),(5,'TKY-261120-4901',4,'2026-11-20','online',19,NULL,'Penumpang Uji','uji.8482f3e3@lokal.test','081212836412',1,0,120000,120000,NULL,'lunas','tidak_ada','2026-11-19 02:03:19','2026-11-18 17:48:19','2026-11-18 17:50:38');
/*!40000 ALTER TABLE `pemesanan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengguna`
--

DROP TABLE IF EXISTS `pengguna`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengguna` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `nama` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `google_id` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `username` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `no_hp` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `peran` enum('penumpang','admin','agen','petugas') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'penumpang',
  `aktif` tinyint(1) NOT NULL DEFAULT '1',
  `terakhir_login` timestamp NULL DEFAULT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `pengguna_email_unique` (`email`),
  UNIQUE KEY `pengguna_google_id_unique` (`google_id`),
  UNIQUE KEY `pengguna_username_unique` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengguna`
--

LOCK TABLES `pengguna` WRITE;
/*!40000 ALTER TABLE `pengguna` DISABLE KEYS */;
INSERT INTO `pengguna` VALUES (1,'Admin Pelabuhan',NULL,NULL,NULL,'admin','$2y$12$OFI31MT7JQnEbH3MBUDp6.kn1lmr5./SrxLA/i5KIdzBT4Lv05RpS','0812-0000-0001','admin',1,'2026-11-18 17:49:49',NULL,'2026-11-18 17:36:11','2026-11-18 17:49:49'),(2,'Petugas Dermaga',NULL,NULL,NULL,'petugas','$2y$12$Za6gFDp.TjdsOZR1uHtFm.lMMsdfYjxgAv1/M5vizQTPoGivLkqzy','0812-0000-0002','petugas',1,'2026-11-18 17:43:44',NULL,'2026-11-18 17:36:11','2026-11-18 17:43:44'),(3,'Agen Tri Putri',NULL,NULL,NULL,'agen.triputri','$2y$12$AAaYvWo3PgFPvo8waCL5H.lw7Zq8brGqALE72f5OWnaYP56A33rV.','0812-0000-0101','agen',1,NULL,NULL,'2026-11-18 17:36:12','2026-11-18 17:36:12'),(4,'Agen Sadewa',NULL,NULL,NULL,'agen.sadewa','$2y$12$lXghEoowTGFMEFfXgopszuqYnuD/LTZTMWUCjwckNuRyL4cqGahOu','0812-0000-0102','agen',1,NULL,NULL,'2026-11-18 17:36:12','2026-11-18 17:36:12'),(5,'Agen Delima',NULL,NULL,NULL,'agen.delima','$2y$12$K0dhE9rQx.7kJ94kJhjy9edO2p.jAA2JgN.4j.Cf1JR9DWK3WiIi.','0812-0000-0103','agen',1,NULL,NULL,'2026-11-18 17:36:12','2026-11-18 17:36:12'),(6,'Agen Rahayu',NULL,NULL,NULL,'agen.rahayu','$2y$12$qT2JSbHt.gWHj0yZgXKDm.rP4/plFMu.yraq0N5jY3m0qeZUEPutW','0812-0000-0104','agen',1,NULL,NULL,'2026-11-18 17:36:12','2026-11-18 17:36:12'),(7,'Agen Menara Gading',NULL,NULL,NULL,'agen.menaragading','$2y$12$8FMds.rGpLvsCQ2lPrdcp.9hTXAFUZAXbU7OcHVKJms9s1LUgU/Te','0812-0000-0105','agen',1,NULL,NULL,'2026-11-18 17:36:12','2026-11-18 17:36:12'),(8,'Agen Minsen',NULL,NULL,NULL,'agen.minsen','$2y$12$bSsgJY071BB9vcavkvfTXuilwM.olEvGrpOzt2DY6kdw.95dmT7cK','0812-0000-0106','agen',1,NULL,NULL,'2026-11-18 17:36:13','2026-11-18 17:36:13'),(9,'Agen Andalas',NULL,NULL,NULL,'agen.andalas','$2y$12$uZVPOKDo.Srjx8vFXcGkF.ZLPzzsi3e5PmgYpU.B0zLuyJ382GJS6','0812-0000-0107','agen',1,'2026-11-18 17:44:33',NULL,'2026-11-18 17:36:13','2026-11-18 17:44:33'),(10,'Agen Borneo Indah',NULL,NULL,NULL,'agen.borneoindah','$2y$12$hskR1mLbKRHigz7yBskuz.ojp8oJwVZVvTL788OCpNJtDS39u9num','0812-0000-0108','agen',1,NULL,NULL,'2026-11-18 17:36:13','2026-11-18 17:36:13'),(11,'Agen Menara Baru',NULL,NULL,NULL,'agen.menarabaru','$2y$12$vN6wiydkDRnw.ztZ8GUcaerHx30uML55werZgd0XpSCyhbe23ZyPO','0812-0000-0109','agen',1,NULL,NULL,'2026-11-18 17:36:13','2026-11-18 17:36:13'),(12,'Agen Anugerah',NULL,NULL,NULL,'agen.anugerah','$2y$12$iIo0CXPkO5suzQFozKeNxuq1HcmU.7crsc8DkGI9xKO0iakI9mUSq','0812-0000-0110','agen',1,NULL,NULL,'2026-11-18 17:36:14','2026-11-18 17:36:14'),(13,'Agen Limex Kaltara',NULL,NULL,NULL,'agen.limexkaltara','$2y$12$wc8oAUSElwf5QJ9T/o0VMeDcGhrTDiB4/Al5i3pcWG5p4IlfmLqXG','0812-0000-0111','agen',1,NULL,NULL,'2026-11-18 17:36:14','2026-11-18 17:36:14'),(14,'Agen Sinar Baru',NULL,NULL,NULL,'agen.sinarbaru','$2y$12$EdBwnP5wRMebF/Y6kYzNYOa7qiFV8.yvnAGqW8NoWeiWHdgj7GrsS','0812-0000-0112','agen',1,NULL,NULL,'2026-11-18 17:36:14','2026-11-18 17:36:14'),(15,'Agen Dewa Sebakis',NULL,NULL,NULL,'agen.dewasebakis','$2y$12$s5r3OhuLs2zPhkVx5QrxQ.sEZYG2ZDKzB4.FF5cWY2SjBENNqOTVS','0812-0000-0113','agen',1,NULL,NULL,'2026-11-18 17:36:14','2026-11-18 17:36:14'),(16,'Agen Menara Sihol',NULL,NULL,NULL,'agen.menarasihol','$2y$12$3k..a4IyRg3oSlI7XouvYOWEt8RiKdECpKaHJW.hbpC1.hoT.PuJW','0812-0000-0114','agen',1,NULL,NULL,'2026-11-18 17:36:14','2026-11-18 17:36:14'),(17,'Agen Sinar Baru 7',NULL,NULL,NULL,'agen.sinarbaru7','$2y$12$4t8tKinkx.AQZXFWc5o.X.QWqSzD/EVHCKjLvLiNDcAR5tTrIEqay','0812-0000-0115','agen',1,NULL,NULL,'2026-11-18 17:36:15','2026-11-18 17:36:15'),(18,'Agen Minsen Junior',NULL,NULL,NULL,'agen.minsenjunior','$2y$12$hvZ7y7IrPOdZG3UXmXhsKu81fVO/vSssVo6BVOUVQgwKFRtb99mVe','0812-0000-0116','agen',1,NULL,NULL,'2026-11-18 17:36:15','2026-11-18 17:36:15'),(19,'Penumpang Uji','uji.8482f3e3@lokal.test',NULL,NULL,NULL,NULL,NULL,'penumpang',1,'2026-11-18 17:47:32','xP5xM0BsCtGW8reB8SGBCIgATsOkqtm1S3M3JniPsbm1h1yPTImgfDiTdUgH','2026-11-18 17:36:15','2026-11-18 17:47:32'),(20,'Budi Hartono','budi.hartono@contoh.test',NULL,NULL,NULL,NULL,NULL,'penumpang',1,NULL,NULL,'2026-11-18 17:36:15','2026-11-18 17:36:15'),(21,'Rina Marlina','rina.marlina@contoh.test',NULL,NULL,NULL,NULL,NULL,'penumpang',1,NULL,NULL,'2026-11-18 17:36:15','2026-11-18 17:36:15');
/*!40000 ALTER TABLE `pengguna` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `penumpang`
--

DROP TABLE IF EXISTS `penumpang`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `penumpang` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `pemesanan_id` bigint(20) unsigned NOT NULL,
  `nama` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nomor_kursi` smallint(5) unsigned NOT NULL,
  `naik_pada` datetime DEFAULT NULL,
  `naik_dicatat_oleh` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `penumpang_pemesanan_id_foreign` (`pemesanan_id`),
  KEY `penumpang_naik_dicatat_oleh_foreign` (`naik_dicatat_oleh`),
  CONSTRAINT `penumpang_naik_dicatat_oleh_foreign` FOREIGN KEY (`naik_dicatat_oleh`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL,
  CONSTRAINT `penumpang_pemesanan_id_foreign` FOREIGN KEY (`pemesanan_id`) REFERENCES `pemesanan` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `penumpang`
--

LOCK TABLES `penumpang` WRITE;
/*!40000 ALTER TABLE `penumpang` DISABLE KEYS */;
INSERT INTO `penumpang` VALUES (1,1,'Andi Saputra',12,NULL,NULL,'2026-11-18 17:36:15','2026-11-18 17:36:15'),(2,1,'Siti Rahma',13,NULL,NULL,'2026-11-18 17:36:15','2026-11-18 17:36:15'),(3,2,'Budi Hartono',1,NULL,NULL,'2026-11-18 17:36:15','2026-11-18 17:36:15'),(4,3,'Rina Marlina',1,NULL,NULL,'2026-11-18 17:36:15','2026-11-18 17:36:15'),(5,3,'Dodi Pratama',2,NULL,NULL,'2026-11-18 17:36:15','2026-11-18 17:36:15'),(6,3,'Sari Wulandari',3,NULL,NULL,'2026-11-18 17:36:15','2026-11-18 17:36:15'),(7,4,'Hasan Basri',1,NULL,NULL,'2026-11-18 17:36:15','2026-11-18 17:36:15'),(8,4,'Nurhayati',2,NULL,NULL,'2026-11-18 17:36:15','2026-11-18 17:36:15'),(9,5,'Penumpang Uji',1,NULL,NULL,'2026-11-18 17:48:19','2026-11-18 17:48:19');
/*!40000 ALTER TABLE `penumpang` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sessions` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `status_keberangkatan`
--

DROP TABLE IF EXISTS `status_keberangkatan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `status_keberangkatan` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `jadwal_id` bigint(20) unsigned NOT NULL,
  `tanggal` date NOT NULL,
  `status` enum('ditunda','dibatalkan') COLLATE utf8mb4_unicode_ci NOT NULL,
  `jam_baru` time DEFAULT NULL,
  `alasan` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `dibuat_oleh` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `status_keberangkatan_jadwal_id_tanggal_unique` (`jadwal_id`,`tanggal`),
  KEY `status_keberangkatan_dibuat_oleh_foreign` (`dibuat_oleh`),
  CONSTRAINT `status_keberangkatan_dibuat_oleh_foreign` FOREIGN KEY (`dibuat_oleh`) REFERENCES `pengguna` (`id`) ON DELETE SET NULL,
  CONSTRAINT `status_keberangkatan_jadwal_id_foreign` FOREIGN KEY (`jadwal_id`) REFERENCES `jadwal` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `status_keberangkatan`
--

LOCK TABLES `status_keberangkatan` WRITE;
/*!40000 ALTER TABLE `status_keberangkatan` DISABLE KEYS */;
/*!40000 ALTER TABLE `status_keberangkatan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'db_tengkayu'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-01 23:14:08
