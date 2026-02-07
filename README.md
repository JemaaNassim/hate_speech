# Hate to Harmony - PWA Web Application

Une application web progressive (PWA) pour transformer les discours haineux en communication harmonieuse grâce à une IA empathique.

## 🎯 Objectif

Fournir aux utilisateurs une interface web permettant de :
- Visualiser leurs statistiques personnelles via un dashboard interactif
- Personnaliser le comportement de l'IA de détection et de transformation
- Activer/désactiver l'extension Chrome
- Télécharger l'extension depuis le site

## 🏗️ Architecture du Projet

```
hate-to-harmony/
├── frontend/                 # Application React PWA
│   ├── src/
│   │   ├── components/      # Composants React
│   │   ├── pages/          # Pages principales
│   │   ├── store/          # Zustand state management
│   │   ├── i18n/           # Internationalisation
│   │   └── locales/        # Fichiers de traduction
│   ├── public/             # Assets statiques
│   └── package.json
├── server/                 # Backend Node.js
│   ├── models/             # Schémas Mongoose
│   ├── routes/             # Routes API
│   ├── .env               # Variables d'environnement
│   └── package.json
└── extension/             # Extension Chrome (séparé)
```

## 🚀 Démarrage Rapide

### Prérequis

- Node.js (v18 ou supérieur)
- npm ou yarn
- MongoDB (Atlas ou local)

### Installation

1. **Cloner le repository**
   ```bash
   git clone <repository-url>
   cd hate-to-harmony
   ```

2. **Installer les dépendances du frontend**
   ```bash
   cd frontend
   npm install
   ```

3. **Installer les dépendances du backend**
   ```bash
   cd ../server
   npm install
   ```

4. **Configurer les variables d'environnement**
   ```bash
   # Copier le fichier .env exemple
   cp .env.example .env
   
   # Éditer .env avec vos configurations
   nano .env
   ```

### Lancement

1. **Démarrer le backend**
   ```bash
   cd server
   npm run dev
   ```

2. **Démarrer le frontend**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Accéder à l'application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## 📱 Fonctionnalités Principales

### 🔐 Authentification
- Connexion via email/mot de passe
- Authentification Google (OAuth2)
- Inscription avec validation
- Gestion des sessions JWT

### 📊 Dashboard Utilisateur
- Statistiques en temps réel
- Graphiques interactifs (camembert, barres)
- Historique des activités
- Système de gamification (points, niveaux, badges)

### ⚙️ Paramètres IA
- Configuration des types de haine à surveiller
- Ajustement de la sensibilité
- Actions par défaut (bloquer/modifier/alerter)
- Préférences linguistiques

### 🧩 Gestion Extension
- Installation depuis le Chrome Web Store
- Activation/désactivation en temps réel
- Synchronisation des paramètres
- Statut de connexion

## 🛠️ Stack Technique

### Frontend
- **React 19** avec Vite
- **Tailwind CSS** pour le style
- **Zustand** pour la gestion d'état
- **React Router** pour la navigation
- **i18next** pour l'internationalisation
- **Recharts** pour les graphiques
- **PWA** avec vite-plugin-pwa

### Backend
- **Node.js** avec Express
- **MongoDB** avec Mongoose
- **JWT** pour l'authentification
- **bcryptjs** pour le hashage
- **express-validator** pour la validation
- **helmet** et **rate-limiting** pour la sécurité

## 🌐 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `POST /api/auth/google` - Auth Google
- `GET /api/auth/verify` - Vérifier token

### Utilisateurs
- `GET /api/users/:userId/stats` - Statistiques
- `PUT /api/users/:userId/stats` - Mettre à jour stats
- `POST /api/users/:userId/points` - Ajouter points
- `GET /api/users/:userId/profile` - Profil utilisateur
- `DELETE /api/users/:userId/delete-account` - Supprimer compte

## 📝 Configuration

### Variables d'environnement (.env)

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb+srv://...

# JWT
JWT_SECRET=votre-secret-key
JWT_EXPIRE=7d

# CORS
FRONTEND_URL=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## 🎨 Design System

### Couleurs
- **Primary**: Blue (#3b82f6)
- **Harmony**: Green (#22c55e)
- **Warning**: Orange (#f59e0b)
- **Error**: Red (#ef4444)

### Composants
- Cards avec ombres subtiles
- Boutons avec états hover/focus
- Formulaires avec validation
- Navigation responsive

## 🌍 Internationalisation

Support multilingue :
- **Français** (par défaut)
- **English**
- **العربية** (Arabe standard - prévu)

## 📱 PWA Features

- Installation sur desktop/mobile
- Mode hors-ligne limité
- Notifications push (prévu)
- Mise à jour automatique

## 🔒 Sécurité

- Hashage des mots de passe (bcrypt)
- Tokens JWT avec expiration
- Rate limiting sur les API
- Validation des entrées
- CORS configuré
- Helmet pour les headers HTTP

## 🚀 Déploiement

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build
# Déployer le dossier dist/
```

### Backend (Heroku/Railway)
```bash
cd server
npm start
```

## 📈 Monitoring

- Health check: `/api/health`
- Logs d'erreurs
- Métriques de performance
- Statistiques d'utilisation

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature
3. Commit les changements
4. Push vers la branche
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence ISC.

## 🆘 Support

Pour toute question ou problème :
- Créer une issue sur GitHub
- Contacter l'équipe de développement

---

**Transformons la haine en harmonie, un message à la fois.** 🕊️
