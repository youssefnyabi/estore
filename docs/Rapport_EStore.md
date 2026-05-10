# Rapport technique - Projet E-Store

## 1. Presentation

E-Store est une application e-commerce full stack specialisee dans les produits
electroniques. Le frontend est realise avec ReactJS et Vite, le backend avec
Spring Boot, Spring Data JPA et Spring Security, et la base de donnees est MySQL.

L'objectif est de permettre au client de consulter, rechercher, comparer et
commander des produits, et de permettre a l'administrateur de gerer la boutique
depuis un dashboard.

## 2. Technologies

| Couche | Technologies |
|---|---|
| Frontend | ReactJS, Vite, JavaScript, CSS |
| Backend | Spring Boot, Spring Web, Spring Validation |
| Securite | Spring Security, JWT signe, BCrypt |
| Persistance | Spring Data JPA, Hibernate |
| Base de donnees | MySQL |
| Build backend | Maven |

## 3. Architecture

L'application respecte une architecture en couches:

```text
React frontend
  -> API REST
    -> Controller
      -> Service
        -> Repository
          -> MySQL
```

Role des packages:

- `controller`: expose les endpoints REST.
- `service`: contient la logique metier.
- `repository`: communique avec MySQL via JPA.
- `entity`: represente les tables.
- `dto`: transporte seulement les donnees utiles entre frontend et backend.
- `security`: gere JWT et protection des routes.
- `config`: configure CORS, securite, seed de donnees.
- `exception`: centralise les erreurs.

## 4. Roles

### Client

Le client peut:

- creer un compte et se connecter;
- consulter, rechercher et filtrer les produits;
- voir le detail et la fiche technique d'un produit;
- ajouter au panier, modifier les quantites et commander;
- choisir les informations de livraison et paiement a la livraison;
- consulter l'historique des commandes;
- ajouter aux favoris;
- comparer des produits;
- laisser un avis;
- envoyer une reclamation;
- demander un retour depuis une commande livree.

### Administrateur

L'administrateur peut:

- acceder au dashboard protege;
- gerer les produits et le stock;
- gerer les categories;
- gerer les marques;
- gerer les utilisateurs;
- consulter et changer le statut des commandes;
- gerer les promotions;
- consulter/moderer les avis;
- traiter les reclamations;
- traiter les demandes de retour;
- superviser la plateforme avec statistiques et alertes stock.

## 5. Fonctionnalites realisees

### Catalogue electronique

Chaque produit peut contenir:

- nom, description courte, description complete;
- prix, ancien prix et promotion;
- categorie, marque et modele;
- stock disponible et stock minimal;
- etat: neuf, occasion, reconditionne, open box, comme neuf;
- garantie;
- caracteristiques: RAM, stockage, processeur, taille ecran, couleur;
- numero de serie ou IMEI.

### Commande

Workflow:

1. Le client ajoute des produits au panier.
2. Le backend verifie le stock.
3. Le checkout cree une commande.
4. Le paiement est cree en `PENDING`.
5. La livraison est creee en `NOT_SHIPPED`.
6. Les lignes de commande sont enregistrees.
7. Le stock diminue automatiquement.
8. Un mouvement de stock est enregistre.
9. Le panier est vide.

Statuts commande:

- `PENDING`
- `CONFIRMED`
- `PROCESSING`
- `SHIPPED`
- `DELIVERED`
- `CANCELLED`
- `RETURNED`

Statuts paiement:

- `PENDING`
- `PAID`
- `FAILED`
- `REFUNDED`

Statuts livraison:

- `NOT_SHIPPED`
- `SHIPPED`
- `IN_DELIVERY`
- `DELIVERED`
- `DELIVERY_FAILED`

## 6. Base de donnees MySQL

Base utilisee:

```text
estore_db
```

Tables principales:

- `users`
- `roles`
- `profiles`
- `products`
- `categories`
- `brands`
- `product_images`
- `product_specs`
- `carts`
- `cart_items`
- `orders`
- `order_items`
- `payments`
- `deliveries`
- `reviews`
- `wishlists`
- `promotions`
- `complaints`
- `returns`
- `stock_movements`

Configuration:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/estore_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=
spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false
```

Hibernate cree et met a jour les tables automatiquement grace a
`spring.jpa.hibernate.ddl-auto=update`.

## 7. Securite

La securite contient:

- hashage des mots de passe avec BCrypt;
- JWT signe apres login/register;
- envoi du token par le frontend dans `Authorization: Bearer <token>`;
- protection des routes admin avec Spring Security;
- CORS configure pour Vite;
- validation des DTO;
- gestion globale des exceptions;
- protection contre les injections SQL grace a JPA/Hibernate.

Les mots de passe sont stockes hashes dans MySQL. Le champ `password` ne doit
jamais etre envoye au frontend.

## 8. API REST principale

| Methode | Endpoint | Role | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Creer compte |
| POST | `/api/auth/login` | Public | Connexion JWT |
| GET | `/api/products` | Public | Catalogue |
| GET | `/api/products/{id}` | Public | Detail produit |
| POST | `/api/products` | Admin | Ajouter produit |
| PUT | `/api/products/{id}` | Admin | Modifier produit |
| PATCH | `/api/products/{id}/stock` | Admin | Modifier stock |
| DELETE | `/api/products/{id}` | Admin | Supprimer produit |
| GET | `/api/categories` | Public | Categories |
| POST | `/api/categories` | Admin | Ajouter categorie |
| GET | `/api/brands` | Public | Marques |
| POST | `/api/admin/brands` | Admin | Ajouter marque |
| GET | `/api/cart/{userId}` | Client | Panier |
| POST | `/api/cart/items` | Client | Ajouter au panier |
| POST | `/api/cart/checkout` | Client | Valider commande |
| GET | `/api/orders/user/{userId}` | Client | Mes commandes |
| GET | `/api/orders` | Admin | Toutes les commandes |
| PUT | `/api/orders/{id}/status` | Admin | Changer statut |
| POST | `/api/reviews` | Client | Ajouter avis |
| GET | `/api/products/{id}/reviews` | Public | Avis produit |
| DELETE | `/api/admin/reviews/{id}` | Admin | Supprimer avis |
| GET | `/api/wishlists/{userId}` | Client | Favoris |
| POST | `/api/wishlists` | Client | Ajouter favori |
| POST | `/api/complaints` | Client | Reclamation |
| GET | `/api/admin/complaints` | Admin | Reclamations |
| PUT | `/api/admin/complaints/{id}/status` | Admin | Statut reclamation |
| POST | `/api/returns` | Client | Demande retour |
| GET | `/api/admin/returns` | Admin | Retours |
| PUT | `/api/admin/returns/{id}/status` | Admin | Statut retour |
| GET | `/api/admin/promotions` | Admin | Promotions |
| POST | `/api/admin/promotions` | Admin | Ajouter promotion |

## 9. Design frontend

Le frontend garde le style existant:

- sidebar sombre;
- zone principale claire;
- cartes produits;
- panels admin;
- formulaires simples;
- layout responsive.

Ajouts UI:

- fiche technique dans la modale produit;
- favoris;
- comparaison de produits;
- avis clients;
- reclamations client;
- gestion marques, promotions, avis, reclamations et retours cote admin.

## 10. Diagramme de cas d'utilisation

```mermaid
flowchart LR
    Visiteur(["Visiteur"])
    Client(["Client"])
    Admin(["Administrateur"])

    UC1(("Creer un compte"))
    UC2(("Se connecter"))
    UC3(("Consulter catalogue"))
    UC4(("Rechercher / filtrer"))
    UC5(("Comparer produits"))
    UC6(("Voir detail produit"))
    UC7(("Gerer panier"))
    UC8(("Valider commande"))
    UC9(("Suivre commandes"))
    UC10(("Gerer favoris"))
    UC11(("Laisser avis"))
    UC12(("Faire reclamation"))
    UC13(("Demander retour"))

    UC14(("Gerer produits"))
    UC15(("Gerer categories"))
    UC16(("Gerer marques"))
    UC17(("Gerer utilisateurs"))
    UC18(("Gerer commandes"))
    UC19(("Gerer stock"))
    UC20(("Gerer promotions"))
    UC21(("Moderer avis"))
    UC22(("Traiter reclamations"))
    UC23(("Traiter retours"))
    UC24(("Voir statistiques"))

    Visiteur --> UC1
    Visiteur --> UC2
    Visiteur --> UC3
    Visiteur --> UC4
    Visiteur --> UC6

    Client --> UC5
    Client --> UC7
    Client --> UC8
    Client --> UC9
    Client --> UC10
    Client --> UC11
    Client --> UC12
    Client --> UC13

    Admin --> UC14
    Admin --> UC15
    Admin --> UC16
    Admin --> UC17
    Admin --> UC18
    Admin --> UC19
    Admin --> UC20
    Admin --> UC21
    Admin --> UC22
    Admin --> UC23
    Admin --> UC24
```

## 11. Diagramme d'activite - checkout

```mermaid
flowchart TD
    A(["Debut"]) --> B["Client ouvre le panier"]
    B --> C{"Panier vide ?"}
    C -- "Oui" --> D["Afficher erreur panier vide"]
    D --> Z(["Fin"])
    C -- "Non" --> E["Envoyer checkout au backend"]
    E --> F["Charger panier depuis MySQL"]
    F --> G["Verifier stock de chaque produit"]
    G --> H{"Stock suffisant ?"}
    H -- "Non" --> I["Retourner erreur stock"]
    I --> Z
    H -- "Oui" --> J["Calculer total et sous-totaux"]
    J --> K["Creer commande"]
    K --> L["Creer order_items"]
    L --> M["Creer payment PENDING"]
    M --> N["Creer delivery NOT_SHIPPED"]
    N --> O["Diminuer le stock"]
    O --> P["Creer stock_movements OUT"]
    P --> Q["Vider panier"]
    Q --> R["Retourner confirmation"]
    R --> Z
```

## 12. Diagramme de sequence - commande

```mermaid
sequenceDiagram
    actor Client
    participant React
    participant CartController
    participant CartService
    participant ProductRepository
    participant OrderRepository
    participant PaymentRepository
    participant DeliveryRepository
    participant StockMovementRepository
    participant MySQL

    Client->>React: Cliquer Commander
    React->>CartController: POST /api/cart/checkout avec JWT
    CartController->>CartService: checkout(request)
    CartService->>MySQL: Charger panier et lignes
    CartService->>ProductRepository: Verifier stock
    ProductRepository->>MySQL: SELECT products
    MySQL-->>ProductRepository: Produits
    ProductRepository-->>CartService: Stock disponible
    CartService->>CartService: Calcul total
    CartService->>OrderRepository: save(order)
    OrderRepository->>MySQL: INSERT orders, order_items
    CartService->>PaymentRepository: save(payment)
    PaymentRepository->>MySQL: INSERT payments
    CartService->>DeliveryRepository: save(delivery)
    DeliveryRepository->>MySQL: INSERT deliveries
    CartService->>StockMovementRepository: save(movement)
    StockMovementRepository->>MySQL: INSERT stock_movements
    CartService->>MySQL: UPDATE products, DELETE cart_items
    CartService-->>CartController: OrderDto
    CartController-->>React: JSON
    React-->>Client: Confirmation
```

## 13. Diagramme de classes

```mermaid
classDiagram
    class User {
      Long id
      String firstName
      String lastName
      String email
      String phone
      String password
      Role role
      UserStatus status
    }

    class Product {
      Long id
      String name
      String shortDescription
      String fullDescription
      BigDecimal price
      BigDecimal oldPrice
      Integer stock
      Integer minStockQuantity
      ProductCondition condition
      String warrantyType
    }

    class Category {
      Long id
      String name
      String slug
    }

    class Brand {
      Long id
      String name
      String logo
    }

    class Cart {
      Long id
    }

    class CartItem {
      Long id
      Integer quantity
      BigDecimal price
    }

    class CustomerOrder {
      Long id
      String orderNumber
      OrderStatus status
      PaymentStatus paymentStatus
      DeliveryStatus deliveryStatus
      BigDecimal total
    }

    class OrderItem {
      Long id
      Integer quantity
      BigDecimal unitPrice
      BigDecimal lineTotal
    }

    class Payment {
      Long id
      PaymentMethod method
      BigDecimal amount
      PaymentStatus status
    }

    class Delivery {
      Long id
      String fullName
      String phone
      String address
      DeliveryStatus status
    }

    class Review {
      Long id
      Integer rating
      String comment
    }

    class Wishlist {
      Long id
    }

    class Complaint {
      Long id
      String subject
      String message
      ComplaintStatus status
    }

    class ReturnRequest {
      Long id
      String reason
      ReturnStatus status
    }

    class StockMovement {
      Long id
      StockMovementType type
      Integer quantity
      String reason
    }

    User "1" --> "1" Cart
    User "1" --> "*" CustomerOrder
    User "1" --> "*" Review
    User "1" --> "*" Wishlist
    User "1" --> "*" Complaint
    User "1" --> "*" ReturnRequest
    Category "1" --> "*" Product
    Brand "1" --> "*" Product
    Product "1" --> "*" CartItem
    Cart "1" --> "*" CartItem
    CustomerOrder "1" --> "*" OrderItem
    CustomerOrder "1" --> "1" Payment
    CustomerOrder "1" --> "1" Delivery
    Product "1" --> "*" Review
    Product "1" --> "*" StockMovement
    Product "1" --> "*" ReturnRequest
```

## 14. Gestion des erreurs

La classe `RestExceptionHandler` centralise:

- erreurs de validation DTO;
- ressource introuvable;
- email deja utilise;
- mauvais identifiants;
- compte desactive;
- panier vide;
- stock insuffisant;
- erreurs metier.

## 15. Comptes de demonstration

```text
Admin  : admin@estore.com / admin123
Client : client@estore.com / client123
```

## 16. Lancement

Backend:

```bash
cd backend
mvn spring-boot:run
```

Frontend:

```bash
npm run dev
```

MySQL doit etre lance localement. La base `estore_db` apparait dans phpMyAdmin
apres le demarrage du backend, car Hibernate cree les tables automatiquement.

## 17. Conclusion

La version actuelle respecte la demande principale: React/Vite cote frontend,
Spring Boot/JPA cote backend, MySQL comme base unique, architecture propre,
securite avec BCrypt et JWT, dashboard admin, gestion catalogue, stock, commandes,
favoris, avis, promotions, reclamations et retours.
