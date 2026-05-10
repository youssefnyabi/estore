# E-Store Fullstack

Application e-commerce full-stack:

- Frontend: ReactJS + Vite
- Backend: Spring Boot + Spring Data JPA
- Database: MySQL
- Securite: Spring Security + JWT + BCrypt

## Structure

```text
fullstack/
  src/                 React app
  backend/             Spring Boot REST API
  database/            SQL helper
```

## Lancer MySQL

Creer une base MySQL nommee `estore_db`, ou laisser Spring la creer si votre utilisateur MySQL a le droit:

```sql
CREATE DATABASE IF NOT EXISTS estore_db;
```

Par defaut le backend utilise cette configuration dans `backend/src/main/resources/application.properties`:

```text
spring.datasource.url=jdbc:mysql://localhost:3306/estore_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=
```

Si votre MySQL a un mot de passe, ajoutez-le dans `spring.datasource.password`.

## Lancer le backend

Maven doit etre installe dans le PATH.

```bash
cd backend
mvn spring-boot:run
```

API: `http://localhost:8080/api`

Comptes de demo crees automatiquement:

```text
Admin: admin@estore.com / admin123
Client: client@estore.com / client123
```

## Lancer le frontend

Dans un autre terminal:

```bash
npm install
npm run dev
```

Frontend: `http://localhost:5173`

Le proxy Vite redirige `/api` vers `http://localhost:8080`.

## Fonctionnalites

- Catalogue produits
- Filtrage par categorie et recherche
- Details produit
- Authentification avec JWT
- Panier
- Checkout et commandes
- Historique de commandes client
- Favoris, comparaison de produits et avis
- Reclamations client et demandes de retour
- Dashboard admin
- CRUD produits
- CRUD categories
- CRUD marques
- Gestion des promotions
- Moderation des avis
- Traitement des reclamations et retours
- Gestion des utilisateurs
- Gestion du stock
- Consultation et changement des statuts de commandes
- Supervision plateforme: stock faible, commandes par statut, revenu, utilisateurs
- Verification du stock, calcul des montants et mise a jour automatique du stock
- Profil utilisateur editable
- Gestion centralisee des erreurs cote backend
