-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: localhost    Database: packmate
-- ------------------------------------------------------
-- Server version	8.0.42

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `admin`
--

DROP TABLE IF EXISTS `admin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `password` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_general_ci DEFAULT 'Admin',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin`
--

LOCK TABLES `admin` WRITE;
/*!40000 ALTER TABLE `admin` DISABLE KEYS */;
INSERT INTO `admin` VALUES (1,'admin@packmate.com','admin123','Admin','2026-02-03 06:28:58');
/*!40000 ALTER TABLE `admin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_items`
--

DROP TABLE IF EXISTS `booking_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `booking_id` int NOT NULL,
  `item_type` varchar(100) COLLATE utf8mb4_general_ci NOT NULL COMMENT 'e.g. furniture, boxes, appliances',
  `quantity` int DEFAULT '1',
  `notes` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `booking_id` (`booking_id`),
  CONSTRAINT `booking_items_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_items`
--

LOCK TABLES `booking_items` WRITE;
/*!40000 ALTER TABLE `booking_items` DISABLE KEYS */;
INSERT INTO `booking_items` VALUES (1,1,'furniture',1,NULL,'2026-04-10 12:14:31'),(2,2,'furniture',1,NULL,'2026-04-12 19:20:59'),(3,3,'furniture',1,NULL,'2026-04-17 07:10:49'),(4,4,'furniture',1,NULL,'2026-04-17 07:28:03'),(5,5,'furniture',1,NULL,'2026-04-17 07:28:46'),(6,6,'furniture',1,NULL,'2026-04-21 09:40:42'),(7,7,'furniture',1,NULL,'2026-04-21 09:45:17'),(8,8,'furniture',1,NULL,'2026-04-21 10:06:13'),(9,9,'furniture',1,NULL,'2026-04-21 10:19:49'),(10,10,'furniture',1,NULL,'2026-04-21 10:32:13'),(11,12,'furniture',1,NULL,'2026-04-21 10:40:56');
/*!40000 ALTER TABLE `booking_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `company_id` int NOT NULL,
  `from_address` text COLLATE utf8mb4_general_ci NOT NULL,
  `to_address` text COLLATE utf8mb4_general_ci NOT NULL,
  `from_location` varchar(200) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `to_location` varchar(200) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `distance_km` decimal(10,2) DEFAULT '0.00',
  `truck_type` varchar(50) COLLATE utf8mb4_general_ci DEFAULT 'medium',
  `estimated_boxes` int DEFAULT '0',
  `estimated_cost` decimal(12,2) DEFAULT '0.00',
  `inventory_images` text COLLATE utf8mb4_general_ci,
  `status` varchar(50) COLLATE utf8mb4_general_ci DEFAULT 'Pending' COMMENT 'Pending, Packing, Transit, Delivered',
  `booking_date` date DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `house_type` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_bookings_user` (`user_id`),
  KEY `idx_bookings_company` (`company_id`),
  KEY `idx_bookings_status` (`status`),
  CONSTRAINT `bookings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `bookings_ibfk_2` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES (1,3,2,'asdfg','ssdfg','Ernakulam','Ernakulam',120.00,'large',13,3516.00,NULL,'Cancelled','2026-04-10','2026-04-10 12:14:31','2BHK'),(2,3,2,'North Paravur ','Aluva','Paravur','Aluva',16.00,'medium',13,3516.00,NULL,'Pending','2026-04-14','2026-04-12 19:20:59','2BHK'),(3,3,1,'Paravur','Aluva','Paravur','Aluva',80.00,'large',375,7140.00,NULL,'Pending','2026-04-18','2026-04-17 07:10:49','2BHK'),(4,3,1,'Angamaly`','Paravur','Angamaly','Paravur',10.00,'small',5,680.00,NULL,'Pending','2026-04-18','2026-04-17 07:28:03','1BHK'),(5,3,1,'Edapally','Aluva','Ern','',20.00,'small',10,860.00,NULL,'Pending',NULL,'2026-04-17 07:28:46',NULL),(6,3,1,'Paravur','Aluva','Paravur','Aluva',25.00,'medium',10,1250.00,NULL,'Pending','2026-04-22','2026-04-21 09:40:41','2BHK'),(7,3,1,'Kochi','Aluva','Kochi','Aluva',25.00,'large',50,2250.00,NULL,'Pending','2026-04-24','2026-04-21 09:45:16','3BHK'),(8,3,1,'perumbavoor','paravur','aluva','paravur',25.00,'medium',10,1250.00,NULL,'Pending','2026-04-23','2026-04-21 10:06:13','2BHK'),(9,4,2,'aluva','edapally','aluva','edapally1',25.00,'medium',25,1475.00,NULL,'Pending','2026-04-22','2026-04-21 10:19:49','2BHK'),(10,4,1,'angmaly','paravur','angamaly','paravur',15.00,'medium',25,1355.00,NULL,'Pending','2026-04-23','2026-04-21 10:32:13','2BHK'),(11,3,1,'Test From','Test To',NULL,NULL,0.00,'medium',0,0.00,'test1.jpg,test2.jpg','Pending',NULL,'2026-04-21 10:35:16',NULL),(12,4,1,'Aluva','kalamassery','aluva','aluva',50.00,'medium',15,1625.00,NULL,'Pending','2026-04-22','2026-04-21 10:40:56','3BHK');
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `chat_messages`
--

DROP TABLE IF EXISTS `chat_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chat_messages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `booking_id` int NOT NULL,
  `sender_type` varchar(20) COLLATE utf8mb4_general_ci NOT NULL COMMENT 'user, company, admin',
  `sender_id` int NOT NULL COMMENT 'user_id or company_id or admin_id',
  `message` text COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_chat_booking` (`booking_id`),
  CONSTRAINT `chat_messages_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chat_messages`
--

LOCK TABLES `chat_messages` WRITE;
/*!40000 ALTER TABLE `chat_messages` DISABLE KEYS */;
/*!40000 ALTER TABLE `chat_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `companies`
--

DROP TABLE IF EXISTS `companies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `companies` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(150) COLLATE utf8mb4_general_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `password` varchar(100) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '',
  `phone` varchar(20) COLLATE utf8mb4_general_ci NOT NULL,
  `location` varchar(200) COLLATE utf8mb4_general_ci NOT NULL,
  `address` text COLLATE utf8mb4_general_ci,
  `description` text COLLATE utf8mb4_general_ci,
  `truck_types` varchar(255) COLLATE utf8mb4_general_ci DEFAULT 'small,medium,large',
  `price_per_km` decimal(10,2) DEFAULT '0.00',
  `approved` tinyint(1) DEFAULT '0' COMMENT '0=pending, 1=approved, 2=rejected',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_companies_location` (`location`),
  KEY `idx_companies_approved` (`approved`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `companies`
--

LOCK TABLES `companies` WRITE;
/*!40000 ALTER TABLE `companies` DISABLE KEYS */;
INSERT INTO `companies` VALUES (1,'Cellar innovative developers','cid@gmail.com','asd','8547095965','Aluva','Gokulam house\nUccp\nNear perikapalam\nEast kadungallor\nAluva 2 ,','','small,medium,large',60.00,1,'2026-02-03 10:04:27'),(2,'Cellar','cellar@gmail.com','asdasd','8520753951','Kerala','Cellar Innovative Developer, Aluva','','small,medium,large',8.00,1,'2026-02-19 05:28:34');
/*!40000 ALTER TABLE `companies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `booking_id` int NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `status` varchar(50) COLLATE utf8mb4_general_ci DEFAULT 'success' COMMENT 'success, failed, pending',
  `payment_method` varchar(50) COLLATE utf8mb4_general_ci DEFAULT 'card',
  `transaction_id` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `booking_id` (`booking_id`),
  CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (1,2,3516.00,'success','card',NULL,'2026-04-12 19:21:14'),(2,3,7140.00,'success','card','PMYRZHW981Q','2026-04-17 07:24:50'),(3,4,680.00,'cod','cod','PMHPVQYLDXN','2026-04-17 07:28:09'),(4,7,2250.00,'success','card','PMTYJR628BA','2026-04-21 09:46:00'),(5,8,1250.00,'success','card','PMCXWSE2I17','2026-04-21 10:06:37'),(6,9,1475.00,'success','card','PMC5BK5PFKU','2026-04-21 10:20:03'),(7,10,1355.00,'success','card','PM3PQPSI6ZE','2026-04-21 10:32:27'),(8,12,1625.00,'success','card','PMGP9L65QWD','2026-04-21 10:42:02');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `company_id` int NOT NULL,
  `booking_id` int DEFAULT NULL,
  `rating` int NOT NULL,
  `review_text` text COLLATE utf8mb4_general_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `company_id` (`company_id`),
  KEY `booking_id` (`booking_id`),
  CONSTRAINT `reviews_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `reviews_ibfk_2` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  CONSTRAINT `reviews_ibfk_3` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`),
  CONSTRAINT `reviews_chk_1` CHECK (((`rating` >= 1) and (`rating` <= 5)))
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES (1,2,1,2,5,'Good Service','2026-02-19 06:50:54'),(2,2,1,4,5,'','2026-03-08 19:11:21');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_notifications`
--

DROP TABLE IF EXISTS `user_notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `booking_id` int NOT NULL,
  `message` varchar(500) NOT NULL,
  `is_read` tinyint DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `booking_id` (`booking_id`),
  KEY `idx_user_notifications_user` (`user_id`),
  KEY `idx_user_notifications_created` (`created_at` DESC),
  CONSTRAINT `user_notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_notifications_ibfk_2` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_notifications`
--

LOCK TABLES `user_notifications` WRITE;
/*!40000 ALTER TABLE `user_notifications` DISABLE KEYS */;
INSERT INTO `user_notifications` VALUES (1,3,1,'Your booking #1 (Cellar) is now Cancelled',0,'2026-04-17 07:09:02'),(2,3,2,'Your booking #2 (Cellar) is now Pending',0,'2026-04-17 07:09:02'),(3,3,3,'Success! Your booking #3 has been created and is awaiting company confirmation.',0,'2026-04-17 07:10:49'),(4,3,4,'Success! Your booking #4 has been created and is awaiting company confirmation.',0,'2026-04-17 07:28:03'),(5,3,5,'Success! Your booking #5 has been created and is awaiting company confirmation.',0,'2026-04-17 07:28:46'),(6,3,6,'Success! Your booking #6 has been created and is awaiting company confirmation.',0,'2026-04-21 09:40:41'),(7,3,7,'Success! Your booking #7 has been created and is awaiting company confirmation.',0,'2026-04-21 09:45:16'),(8,3,8,'Success! Your booking #8 has been created and is awaiting company confirmation.',1,'2026-04-21 10:06:13'),(9,4,9,'Success! Your booking #9 has been created and is awaiting company confirmation.',0,'2026-04-21 10:19:49'),(10,4,10,'Success! Your booking #10 has been created and is awaiting company confirmation.',0,'2026-04-21 10:32:13'),(11,4,12,'Success! Your booking #12 has been created and is awaiting company confirmation.',0,'2026-04-21 10:40:56');
/*!40000 ALTER TABLE `user_notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `mobile` varchar(15) COLLATE utf8mb4_general_ci NOT NULL,
  `password` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Anandhu S','anandhuwarriem@gmail.com','8547095929','asd','2026-02-03 06:53:56'),(2,'test','test@gamil.com','9517538520','asdasd','2026-02-18 18:27:02'),(3,'Naazim','naazim@gmail.com','9847747050','naazim@123','2026-03-08 19:58:00'),(4,'Jessy','jessy@gmail.com','9517538520','jessy@123','2026-04-21 10:13:03');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-04-21 16:21:02
