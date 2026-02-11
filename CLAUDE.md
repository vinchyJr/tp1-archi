# CLAUDE.md - SUPER OUF

## Projet

Application web de liste de courses collaborative. Les familles (ou groupes) partagent des listes, les enfants/invités proposent des produits, les parents/admins valident.

## Stack

- **Frontend** : React + Vite 5 (port 5173)
- **Backend** : Node.js + Express (port 3001)
- **Base de données** : SQLite + Sequelize (fichier local `server/database.sqlite`)
- **Temps réel** : Socket.IO
- **Auth** : JWT + bcrypt

## Commandes

```bash
npm run setup     # Installe tout + seed la base
npm run dev       # Lance server + client en parallèle (concurrently)
npm run seed      # Réinitialise la base avec données de test
```

## Comptes de test (après seed)

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| Parent (ADMIN) | papa@dupont.fr | password123 |
| Parent (ADMIN) | maman@dupont.fr | password123 |
| Enfant (MEMBER) | lucas@dupont.fr | password123 |
| Enfant (MEMBER) | emma@dupont.fr | password123 |
| Enseigne (SUPEROUF) | admin@superouf.fr | superouf123 |

Code invitation famille Dupont : `dupont123`

## Structure

```
superouf/
├── server/src/
│   ├── config/database.js        # Config SQLite
│   ├── models/                   # User, Group, ShoppingList, Product
│   ├── routes/                   # auth, groups, lists, products, superouf
│   ├── middleware/auth.js        # JWT + rôles
│   ├── services/socketService.js # Socket.IO
│   ├── seeds/seed.js             # Données de test
│   └── index.js                  # Point d'entrée Express
├── client/src/
│   ├── contexts/AuthContext.jsx   # Auth state global
│   ├── services/api.js            # Appels Axios centralisés
│   ├── services/socket.js         # Client Socket.IO
│   ├── components/                # Navbar, ProtectedRoute, ProductItem, AddProductForm
│   ├── pages/                     # Login, Register, GroupSetup, Dashboard, ShoppingList, Admin, Group, History, Suggestions, SuperOufDashboard
│   ├── App.jsx                    # Routage principal
│   └── main.jsx                   # Point d'entrée React
└── package.json                   # Scripts racine (concurrently)
```

## Modèles de données

- **User** : id, email, password (hashé), name, role (ADMIN/MEMBER/SUPEROUF), groupId (nullable)
- **Group** : id, name, type (FAMILLE/AUTRE), inviteCode
- **ShoppingList** : id, name, status (ACTIVE/ARCHIVED), groupId
- **Product** : id, name, category, quantity, status (PROPOSED/APPROVED/REJECTED/PURCHASED), proposedBy, reviewedBy, shoppingListId

## Parcours utilisateur

1. **Inscription** : email + mot de passe + nom (pas d'âge)
2. **Groupe** : après inscription, redirigé vers `/group-setup` pour créer ou rejoindre un groupe
   - Créer : choisir type FAMILLE ou AUTRE, le créateur est ADMIN
   - Rejoindre : entrer un code d'invitation, le nouvel arrivant est MEMBER
3. **Rôles** :
   - Groupe FAMILLE : ADMIN = "Parent", MEMBER = "Enfant"
   - Groupe AUTRE : ADMIN = "Admin", MEMBER = "Invité"
   - Les admins peuvent changer les rôles des membres (`PUT /api/groups/members/:id/role`)
4. **Produits** :
   - MEMBER propose un produit -> statut PROPOSED
   - ADMIN valide (APPROVED) ou refuse (REJECTED)
   - ADMIN ajoute directement en APPROVED
   - N'importe qui peut cocher un produit APPROVED -> PURCHASED
   - On peut décocher un PURCHASED -> retourne en APPROVED
5. **Super OUF** : dashboard anonymisé avec tendances, stats, catégories

## Ce qui est fait

- Inscription / connexion JWT
- Création et jonction de groupe avec code d'invitation
- Type de groupe (FAMILLE / AUTRE) avec labels de rôles adaptés
- CRUD listes de courses + archivage + duplication
- CRUD produits avec cycle PROPOSED -> APPROVED -> PURCHASED (réversible)
- Validation admin obligatoire pour les produits des members
- Gestion des rôles par les admins
- Page admin de validation centralisée
- Historique des listes archivées
- Suggestions basées sur l'historique + suggestions populaires
- Commande vocale (Web Speech API)
- Géolocalisation magasins Super OUF
- Socket.IO configuré (rooms par groupe/liste)
- Dashboard Super OUF (données anonymisées)
- CSS complet responsive

## Node.js

Le projet utilise Node.js 21.6.2. Vite a été fixé en v5 pour compatibilité (Vite 7 requiert Node 20.19+ ou 22.12+).
