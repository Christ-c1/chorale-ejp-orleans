# Chorale EJP Orléans — application de gestion

Application web complète pour centraliser le planning, les disponibilités,
les absences et la bibliothèque de chants de la chorale.

- **Comptes réels** (e-mail + mot de passe) avec deux rôles : `admin` et `membre`
- **Admin** : ajoute les membres (rôles/pupitres), gère le planning officiel,
  gère la bibliothèque de chants
- **Membre** : consulte le planning, indique ses disponibilités / signale ses
  absences, consulte les chants (paroles, liens audio/vidéo, exercices)

Technologies : [Next.js](https://nextjs.org) (React) + [Supabase](https://supabase.com)
(base de données + authentification), déployable gratuitement sur [Vercel](https://vercel.com).

---

## 1. Créer le projet Supabase (base de données + comptes)

1. Va sur [supabase.com](https://supabase.com), crée un compte gratuit puis un
   nouveau projet (choisis une région proche, ex. Europe/Paris).
2. Une fois le projet créé, va dans **SQL Editor** (menu de gauche).
3. Ouvre le fichier [`supabase/schema.sql`](./supabase/schema.sql) de ce
   dossier, colle tout son contenu dans l'éditeur SQL, puis clique sur **Run**.
   Cela crée toutes les tables, la sécurité (chaque membre ne peut modifier
   que ses propres réponses ; seuls les admins gèrent chants/planning/membres).
4. Va dans **Project Settings → API**. Note deux valeurs, tu en auras besoin
   à l'étape 3 :
   - **Project URL**
   - **anon public key**
5. (Recommandé) Dans **Authentication → Providers → Email**, tu peux
   désactiver "Confirm email" si tu veux que les membres puissent se
   connecter immédiatement après inscription, sans valider leur e-mail.

## 2. Créer ton compte admin

1. Une fois l'application déployée (étape 3 ci-dessous) ou en local (étape 4),
   va sur la page **Créer un compte** et inscris-toi normalement (tu seras
   "membre" par défaut).
2. Retourne dans Supabase → **SQL Editor** et exécute (en remplaçant par ton
   e-mail) :
   ```sql
   update public.profiles set role = 'admin' where email = 'ton-email@exemple.com';
   ```
3. Reconnecte-toi : tu as maintenant accès aux menus **Membres**,
   **Gérer les chants** et **Gérer le planning**.

## 3. Déployer sur Vercel (gratuit)

1. Crée un compte sur [vercel.com](https://vercel.com) (tu peux te connecter
   avec GitHub).
2. Le plus simple : mets ce dossier sur un dépôt GitHub (crée un nouveau
   repo, pousse ces fichiers), puis dans Vercel clique **Add New → Project**
   et sélectionne ce repo.
   - Si tu ne sais pas utiliser GitHub, dis-le-moi et je t'explique pas à pas.
3. Dans les réglages du projet Vercel, section **Environment Variables**,
   ajoute :
   - `NEXT_PUBLIC_SUPABASE_URL` = l'URL notée à l'étape 1
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = la clé notée à l'étape 1
4. Clique **Deploy**. Après quelques minutes, Vercel te donne un lien du
   type `https://ejp-orleans-chorale.vercel.app` — c'est ce lien que tu
   partages à toute la chorale.

## 4. Tester en local (optionnel, pour un développeur)

```bash
npm install
cp .env.local.example .env.local
# renseigne NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY dans .env.local
npm run dev
```
Puis ouvre [http://localhost:3000](http://localhost:3000).

---

## Comment ça s'utilise au quotidien

- **Ajouter un membre** : il/elle crée son propre compte via "Créer un
  compte" (choisit son pupitre). Il apparaît automatiquement dans
  **Membres** (admin) avec le rôle "membre" — l'admin peut ensuite
  changer son pupitre ou le passer "admin" si besoin.
- **Publier le planning** : admin → **Gérer le planning** → ajouter une
  répétition/culte/concert (date, heure, lieu), et cocher les chants prévus.
- **Disponibilités / absences** : chaque membre va dans **Planning**, et
  clique "Disponible", "Absent(e)" ou "Incertain" pour chaque date
  (avec un motif facultatif). Tout le monde peut voir qui a répondu quoi.
- **Chants** : admin → **Gérer les chants** → ajouter titre, lien audio/vidéo,
  lien du fichier d'exercice (Google Drive, etc.), et coller les paroles.
  Les membres les retrouvent dans **Chants**.

## Limites connues / pistes d'amélioration

- Pas de notifications automatiques (SMS/e-mail/push) quand un planning est
  publié — à ajouter plus tard si besoin (ex. avec Resend pour les e-mails).
- Pas d'upload de fichiers directement dans l'app : on utilise des liens
  (Google Drive, YouTube, WeTransfer...) pour l'audio et les partitions.
  On peut ajouter le stockage de fichiers Supabase plus tard si utile.
- L'app est en français uniquement.

Si tu veux, je peux ajouter une de ces briques ensuite.
