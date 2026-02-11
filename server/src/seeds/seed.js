/**
 * Script de seed : remplit la base de données avec des données de test.
 *
 * Crée :
 * - 1 groupe famille "Famille Dupont" (type FAMILLE)
 * - 2 parents (ADMIN) + 2 enfants (MEMBER)
 * - 1 liste de courses avec des produits à différents statuts
 * - 1 compte Super OUF
 *
 * Exécuter : npm run seed
 */
const { sequelize, User, Group, ShoppingList, Product, UserGroup } = require('../models');

async function seed() {
  try {
    // Réinitialiser la base de données
    await sequelize.sync({ force: true });
    console.log('Base de données réinitialisée');

    // --- Créer le groupe famille ---
    const famille = await Group.create({
      name: 'Famille Dupont',
      type: 'FAMILLE',
      inviteCode: 'dupont123',
    });
    console.log('Groupe créé:', famille.name, '(type:', famille.type + ')');

    // --- Créer les utilisateurs ---
    const papa = await User.create({
      email: 'papa@dupont.fr',
      password: 'password123',
      name: 'Jean Dupont',
      role: 'ADMIN',
    });

    const maman = await User.create({
      email: 'maman@dupont.fr',
      password: 'password123',
      name: 'Marie Dupont',
      role: 'ADMIN',
    });

    const fils = await User.create({
      email: 'lucas@dupont.fr',
      password: 'password123',
      name: 'Lucas Dupont',
      role: 'MEMBER',
    });

    const fille = await User.create({
      email: 'emma@dupont.fr',
      password: 'password123',
      name: 'Emma Dupont',
      role: 'MEMBER',
    });

    // Associer les utilisateurs au groupe via la table de jointure (avec rôle au sein du groupe)
    await UserGroup.create({ userId: papa.id, groupId: famille.id, role: 'ADMIN' });
    await UserGroup.create({ userId: maman.id, groupId: famille.id, role: 'ADMIN' });
    await UserGroup.create({ userId: fils.id, groupId: famille.id, role: 'MEMBER' });
    await UserGroup.create({ userId: fille.id, groupId: famille.id, role: 'MEMBER' });

    console.log('Utilisateurs créés: Jean (Parent), Marie (Parent), Lucas (Enfant), Emma (Enfant)');

    // --- Compte Super OUF (enseigne) ---
    const superoufGroup = await Group.create({
      name: 'Super OUF Admin',
      type: 'AUTRE',
      inviteCode: 'superouf-admin',
    });

    const superoufUser = await User.create({
      email: 'admin@superouf.fr',
      password: 'superouf123',
      name: 'Super OUF Manager',
      role: 'SUPEROUF',
    });
    await UserGroup.create({ userId: superoufUser.id, groupId: superoufGroup.id, role: 'ADMIN' });
    console.log('Compte Super OUF créé');

    // --- Créer une liste de courses ---
    const liste = await ShoppingList.create({
      name: 'Courses de la semaine',
      groupId: famille.id,
    });
    console.log('Liste créée:', liste.name);

    // --- Ajouter des produits avec différents statuts ---
    await Product.create({
      name: 'Lait',
      category: 'Produits laitiers',
      quantity: 2,
      status: 'APPROVED',
      proposedBy: fils.id,
      reviewedBy: papa.id,
      shoppingListId: liste.id,
    });

    await Product.create({
      name: 'Pain',
      category: 'Boulangerie',
      quantity: 1,
      status: 'APPROVED',
      proposedBy: maman.id,
      reviewedBy: maman.id,
      shoppingListId: liste.id,
    });

    await Product.create({
      name: 'Pommes',
      category: 'Fruits et légumes',
      quantity: 6,
      status: 'APPROVED',
      proposedBy: fille.id,
      reviewedBy: papa.id,
      shoppingListId: liste.id,
    });

    await Product.create({
      name: 'Pâtes',
      category: 'Féculents',
      quantity: 3,
      status: 'PURCHASED',
      proposedBy: papa.id,
      reviewedBy: papa.id,
      shoppingListId: liste.id,
    });

    await Product.create({
      name: 'Bonbons',
      category: 'Confiserie',
      quantity: 2,
      status: 'PROPOSED',
      proposedBy: fille.id,
      shoppingListId: liste.id,
    });

    await Product.create({
      name: 'Sodas',
      category: 'Boissons',
      quantity: 4,
      status: 'PROPOSED',
      proposedBy: fils.id,
      shoppingListId: liste.id,
    });

    await Product.create({
      name: 'Energy drink',
      category: 'Boissons',
      quantity: 6,
      status: 'REJECTED',
      proposedBy: fils.id,
      reviewedBy: maman.id,
      shoppingListId: liste.id,
    });

    // --- Liste archivée (historique) ---
    const ancienneListe = await ShoppingList.create({
      name: 'Courses semaine dernière',
      status: 'ARCHIVED',
      groupId: famille.id,
    });

    await Product.create({
      name: 'Riz',
      category: 'Féculents',
      quantity: 1,
      status: 'PURCHASED',
      proposedBy: papa.id,
      reviewedBy: papa.id,
      shoppingListId: ancienneListe.id,
    });

    await Product.create({
      name: 'Yaourts',
      category: 'Produits laitiers',
      quantity: 8,
      status: 'PURCHASED',
      proposedBy: maman.id,
      reviewedBy: maman.id,
      shoppingListId: ancienneListe.id,
    });

    console.log('Produits créés avec différents statuts');
    console.log('\n--- Comptes de test ---');
    console.log('Parent 1 : papa@dupont.fr / password123');
    console.log('Parent 2 : maman@dupont.fr / password123');
    console.log('Enfant 1 : lucas@dupont.fr / password123');
    console.log('Enfant 2 : emma@dupont.fr / password123');
    console.log('Super OUF: admin@superouf.fr / superouf123');
    console.log('Code invitation famille: dupont123');

    process.exit(0);
  } catch (error) {
    console.error('Erreur seed:', error);
    process.exit(1);
  }
}

seed();
