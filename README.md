# SUPER OUF - Liste de courses familiale collaborative

Application web permettant aux familles de partager et gérer leurs listes de courses collaborativement.

## Architecture

```
superouf/
├── server/                    # Backend Node.js + Express
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js    # Configuration SQLite + Sequelize
│   │   ├── middleware/
│   │   │   └── auth.js        # JWT authentication + rôles
│   │   ├── models/
│   │   │   ├── index.js       # Associations entre modèles
│   │   │   ├── User.js        # Utilisateur (email, age, rôle)
│   │   │   ├── Group.js       # Groupe / Famille
│   │   │   ├── ShoppingList.js# Liste de courses
│   │   │   └── Product.js     # Produit générique
│   │   ├── routes/
│   │   │   ├── auth.js        # Register, Login, Me
│   │   │   ├── groups.js      # Gestion du groupe
│   │   │   ├── lists.js       # CRUD listes + archivage
│   │   │   ├── products.js    # CRUD produits + validation
│   │   │   └── superouf.js    # Données anonymisées enseigne
│   │   ├── services/
│   │   │   └── socketService.js # Socket.IO temps réel
│   │   ├── seeds/
│   │   │   └── seed.js        # Données de test
│   │   └── index.js           # Point d'entrée serveur
│   ├── .env
│   └── package.json
│
├── client/                    # Frontend React + Vite
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx         # Barre de navigation
│   │   │   ├── ProtectedRoute.jsx # Route protégée
│   │   │   ├── ProductItem.jsx    # Affichage d'un produit
│   │   │   └── AddProductForm.jsx # Formulaire + commande vocale
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx    # Contexte d'authentification
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx      # Connexion
│   │   │   ├── RegisterPage.jsx   # Inscription
│   │   │   ├── DashboardPage.jsx  # Listes de courses
│   │   │   ├── ShoppingListPage.jsx # Détail d'une liste
│   │   │   ├── AdminPage.jsx      # Validation produits (ADMIN)
│   │   │   ├── GroupPage.jsx      # Gestion famille
│   │   │   ├── HistoryPage.jsx    # Historique
│   │   │   ├── SuggestionsPage.jsx# Suggestions + géolocalisation
│   │   │   └── SuperOufDashboard.jsx # Dashboard enseigne
│   │   ├── services/
│   │   │   ├── api.js             # Appels HTTP (Axios)
│   │   │   └── socket.js         # Client Socket.IO
│   │   ├── App.jsx                # Routage principal
│   │   ├── App.css                # Styles de l'application
│   │   ├── index.css              # Styles globaux
│   │   └── main.jsx               # Point d'entrée React
│   └── package.json
│
└── README.md
```

## Stack technique

| Couche | Technologie | Justification |
|--------|------------|---------------|
| Frontend | React + Vite | Standard moderne, rapide en développement |
| Backend | Node.js + Express | Léger, adapté projet étudiant |
| Base de données | SQLite + Sequelize | Pas d'installation serveur, ORM intuitif |
| Temps réel | Socket.IO | Synchronisation instantanée des listes |
| Auth | JWT + bcrypt | Authentification stateless, mots de passe hashés |

## Installation et lancement

### Prérequis

- Node.js >= 18
- npm

### Installation rapide (une seule commande)

```bash
npm run setup
```

Cette commande installe toutes les dépendances (server + client) et initialise la base de données avec des données de test.

### Lancer le projet (une seule commande)

```bash
npm run dev
```

Cette commande lance le backend et le frontend simultanément.

### Commandes disponibles depuis la racine

| Commande | Description |
|----------|-------------|
| `npm run setup` | Installe tout + seed la base de données |
| `npm run dev` | Lance serveur + client en parallèle |
| `npm run install:all` | Installe les dépendances server + client |
| `npm run seed` | Initialise la base avec les données de test |

Le frontend est accessible sur **http://localhost:5173**
L'API backend tourne sur **http://localhost:3001**

### Comptes de test

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| Parent (ADMIN) | papa@dupont.fr | password123 |
| Parent (ADMIN) | maman@dupont.fr | password123 |
| Enfant (MEMBER) | lucas@dupont.fr | password123 |
| Enfant (MEMBER) | emma@dupont.fr | password123 |
| Enseigne (SUPEROUF) | admin@superouf.fr | superouf123 |

Code d'invitation famille Dupont : `dupont123`

## Fonctionnalités

### Gestion des utilisateurs
- Inscription avec email, mot de passe et **âge obligatoire**
- Création de groupe (famille) ou rejoindre un groupe existant via code d'invitation
- Rôles : **ADMIN** (parents), **MEMBER** (enfants/proches), **SUPEROUF** (enseigne)

### Validation des produits (fonctionnalité centrale)
1. Un **MEMBER** propose un produit -> statut **PROPOSED**
2. Un **ADMIN** valide -> statut **APPROVED** (visible dans la checklist)
3. Un **ADMIN** refuse -> statut **REJECTED**
4. Quelqu'un achète -> statut **PURCHASED**

Les admins ajoutent des produits directement en statut APPROVED.

### Listes de courses collaboratives
- Checklist avec produits groupés par statut
- Gestion des quantités
- Archivage des listes terminées

### Historique et suggestions
- Consultation des listes archivées
- Duplication pour réutiliser une ancienne liste
- Suggestions basées sur l'historique d'achats du groupe
- Suggestions adaptées à l'âge de l'utilisateur

### Fonctionnalités bonus
- **Commande vocale** : bouton micro pour dicter le nom du produit (Web Speech API)
- **Géolocalisation** : affiche le magasin Super OUF le plus proche
- **Temps réel** : mises à jour instantanées via Socket.IO
- **Partage** : code d'invitation pour ajouter des proches au groupe

### Dashboard Super OUF (enseigne)
- Statistiques globales anonymisées
- Tendances des produits les plus demandés
- Répartition par catégorie

## Routes API

### Auth
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Profil utilisateur

### Groupes
- `GET /api/groups/mine` - Mon groupe
- `GET /api/groups/members` - Membres du groupe
- `POST /api/groups/invite` - Nouveau code d'invitation (ADMIN)

### Listes
- `GET /api/lists` - Listes actives
- `POST /api/lists` - Créer une liste
- `GET /api/lists/:id` - Détail d'une liste
- `GET /api/lists/history` - Listes archivées
- `POST /api/lists/:id/archive` - Archiver
- `POST /api/lists/:id/duplicate` - Dupliquer

### Produits
- `POST /api/products` - Proposer un produit
- `PUT /api/products/:id/approve` - Valider (ADMIN)
- `PUT /api/products/:id/reject` - Refuser (ADMIN)
- `PUT /api/products/:id/purchase` - Marquer acheté
- `GET /api/products/suggestions` - Suggestions

### Super OUF
- `GET /api/superouf/trends` - Tendances
- `GET /api/superouf/stats` - Statistiques
- `GET /api/superouf/categories` - Par catégorie

## Modèle de données

```
User (id, email, password, name, age, role, groupId)
  |
  └──> Group (id, name, inviteCode)
         |
         └──> ShoppingList (id, name, status, groupId)
                |
                └──> Product (id, name, category, quantity, status, proposedBy, reviewedBy, shoppingListId)
```
