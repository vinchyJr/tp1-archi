/**
 * Point d'entrée des modèles.
 * Définit toutes les associations (relations) entre les modèles.
 *
 * Relations :
 * - Un Group a plusieurs Users (1:N)
 * - Un Group a plusieurs ShoppingLists (1:N)
 * - Une ShoppingList a plusieurs Products (1:N)
 * - Un User peut proposer plusieurs Products (1:N)
 */
const sequelize = require('../config/database');
const User = require('./User');
const Group = require('./Group');
const ShoppingList = require('./ShoppingList');
const Product = require('./Product');
const UserGroup = require('./UserGroup');

// Many-to-many : un utilisateur peut appartenir à plusieurs groupes
// et un groupe contient plusieurs utilisateurs. Le modèle de jointure
// `UserGroup` permet de stocker le rôle de l'utilisateur dans le groupe.
User.belongsToMany(Group, { through: UserGroup, as: 'groups', foreignKey: 'userId' });
Group.belongsToMany(User, { through: UserGroup, as: 'members', foreignKey: 'groupId' });

// Un groupe contient plusieurs listes de courses
Group.hasMany(ShoppingList, { foreignKey: 'groupId', as: 'shoppingLists' });
ShoppingList.belongsTo(Group, { foreignKey: 'groupId', as: 'group' });

// Une liste de courses contient plusieurs produits
ShoppingList.hasMany(Product, { foreignKey: 'shoppingListId', as: 'products' });
Product.belongsTo(ShoppingList, { foreignKey: 'shoppingListId', as: 'shoppingList' });

// Un utilisateur peut proposer plusieurs produits
User.hasMany(Product, { foreignKey: 'proposedBy', as: 'proposedProducts' });
Product.belongsTo(User, { foreignKey: 'proposedBy', as: 'proposer' });

module.exports = {
  sequelize,
  User,
  Group,
  ShoppingList,
  Product,
  UserGroup,
};
