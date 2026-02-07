# Analyse complète du projet CalmBeforeSend / Hate to Harmony

## 1. Vue d’ensemble

**Nom :** CalmBeforeSend (Hate to Harmony)  
**Objectif :** Détecter et transformer les contenus haineux sur les réseaux sociaux (texte, image, vocal, vidéo) via une extension Chrome et un tableau de bord web.

Le projet est structuré en **4 blocs** :
- **Frontend** (React/Vite) : PWA, dashboard, paramètres, pages marketing
- **Server** (Node/Express) : API REST, auth, logs, stats
- **Extension Chrome** : détection en temps réel sur Facebook, Instagram, Messenger, Twitter/X, TikTok, YouTube
- **Python** (FastAPI) : classification IA (Groq, Hume pour l’audio), optionnel

---

## 2. Architecture technique

### 2.1 Frontend (`frontend/`)

| Élément | Techno |
|--------|--------|
| Framework | React 18 + Vite 7 |
| Styles | Tailwind CSS |
| État | Zustand (authStore, settingsStore, statsStore) |
| Routing | React Router v6 |
| i18n | i18next (fr, en, es, it, de) |
| Graphiques | Recharts |
| Auth web | @react-oauth/google (optionnel) |

**Structure `src/` :**
- `pages/` : Home, Dashboard, Settings, DetectionAnalysis, DetectionIntelligente, ProtectionActive, TransformationPositive, Auth, Badges, Stats
- `components/` : Auth (Login/Register), Dashboard (StatsCards, HateTypeChart, PlatformsChart, RecentHistory), Layout, Navigation, Settings (AIParameters, PrivacySettings, AdvancedSettings), Extension
- `store/` : authStore (login/register/logout, JWT), settingsStore (hateTypes, contentTypes, persist), statsStore (dashboard stats)
- `locales/` : fr, en, es, it, de
- `hooks/` : useAccessibility

**Points importants :**
- Proxy Vite : `/api` → `http://127.0.0.1:5000` (dev)
- statsStore utilise `VITE_API_URL` ou `http://localhost:5000/api` pour les stats
- authStore utilise `/api` (proxy) pour login/register/verify

### 2.2 Backend (`server/`)

| Élément | Techno |
|--------|--------|
| Runtime | Node.js |
| Framework | Express 5 |
| Base de données | MongoDB (Mongoose) |
| Auth | JWT + bcryptjs, Google OAuth2 (google-auth-library) |
| Sécurité | helmet, express-rate-limit, CORS |
| Validation | express-validator |

**Modèles principaux :**
- **User** : firstName, lastName, email, password (optionnel si Google), region, language, googleId, avatar, stats (totalAnalyzed, totalTransformed, totalPoints), isActive, lastLogin
- **Detection** : userId, userEmail, type (text|audio|image|video|received_text), platform, hateType, content, suggestion, action (accepted|ignored|viewed), points, metadata, createdAt
- **Stats** : userId, totalPoints, level, badge, weeklyStats, hateTypeDistribution, topPlatforms, recentHistory, settings (hateTypes, defaultAction, sensitivity, etc.)

**Routes API :**
- `POST/GET /api/auth/*` : register, login, google, google-extension, verify
- `GET /api/users/stats`, `GET /api/users/:id/profile`, etc.
- `POST /api/logs` : enregistrer une détection (authentifié)
- `GET /api/logs` : liste des logs utilisateur
- `GET /api/logs/stats/dashboard` : stats dashboard (todayStats, weeklyStats, topPlatforms, hateTypeDistribution, recentHistory)
- `GET /api/logs/:userId` : logs par userId (si = user connecté)
- `POST /api/classify/text`, `POST /api/classify/image`, `GET /api/classify/health` : proxy vers l’API Python (optionnel)
- `GET /api/health` : health check

**Middleware :** `authenticateToken` (JWT) sur les routes protégées.

### 2.3 Extension Chrome (`extension/`)

- **Manifest v3** : name "Hate to Harmony", version 2.0  
- **Permissions :** storage, activeTab, scripting, identity  
- **Host permissions :** Facebook, Instagram, Messenger, Twitter, X, TikTok, YouTube, localhost (5000, 8000)

**Fichiers principaux :**
- **background.js** : écoute `logDetection` et `getAuthStatus`, appelle `POST /api/logs` avec le token stocké, injecte le content script sur les onglets des réseaux sociaux
- **content.script.js** :  
  - Détection de plateforme (hostname)  
  - Détection **texte** : champs éditables, textarea, input ; mots interdits par catégorie (racism, sexism, religious, lgbtq, disability, other) ; toast + suggestion au clic sur ⚠️  
  - Détection **images** : URLs contenant des mots sensibles → flou + overlay ⚠️  
  - Détection **messages reçus** : `div[dir="auto"]` avec mots interdits → blur + badge  
  - **Vocal** : bouton 🎤 sur les éléments audio, analyse (actuellement mock "i hate you")  
  - Envoi des événements au background avec `action: "logDetection"`, `logAction: "viewed"|"accepted"`, type, content, suggestion, points, metadata  
  - Réglages lus au démarrage : `textEnabled`, `imageEnabled`, `audioEnabled`, `videoEnabled` (chrome.storage.sync)
- **popup.html / popup.js** : toggles Texte, Image, Vidéo, Vocal ; auth Google ou email/mot de passe ; affichage des stats (totalAnalyzed, totalTransformed, totalPoints) ; lien vers le dashboard

**Note :** Le dossier est nommé `extension`.

### 2.4 Service Python (`python/`)

- **FastAPI** : API de classification / transformation.
- **Dépendances :** groq, pydub, hume (audio), streamlit, agno, tavily-python (fake news).
- **Fichier principal :** `api.py` — modèles Pydantic, endpoints (ex. analyse de texte, image), utilisation de **Groq** (LLM) pour la détection et la reformulation.
- **Utilisation :** optionnelle ; le serveur Node fait proxy vers `PYTHON_API_URL` (défaut `http://localhost:8000`) pour `/api/classify/*`. L’extension et le dashboard peuvent fonctionner sans Python (détection côté extension par mots-clés + enregistrement des logs en base).

---

## 3. Flux de données

1. **Utilisateur sur un réseau social**  
   Le content script détecte du texte/image/vocal, affiche toast ou overlay, et envoie un message au background avec `action: "logDetection"`.

2. **Background**  
   Récupère authToken/userId dans `chrome.storage.local`, envoie `POST /api/logs` avec type, content, suggestion, logAction, points, platform, hateType.

3. **Server**  
   Vérifie le JWT, crée une entrée **Detection**, met à jour **User.stats** (totalAnalyzed, totalTransformed, totalPoints).

4. **Dashboard**  
   L’utilisateur connecté appelle `GET /api/logs/stats/dashboard` (avec token) et affiche les cartes (points, niveau, badge), graphiques (hateType, plateformes), historique récent et **stats du jour** (todayStats).

5. **Paramètres**  
   - **Web :** settingsStore (Zustand persist) — hateTypes, contentTypes (text, image, video, audio), defaultAction, sensitivity, language, notifications, cloudSync.  
   - **Extension :** chrome.storage.sync — textEnabled, imageEnabled, videoEnabled, audioEnabled. Les deux ne sont pas synchronisés automatiquement.

---

## 4. Alignement avec `param.txt`

Le fichier **param.txt** décrit les paramètres attendus (types de haine, types de contenu, action par défaut, sensibilité, langue, notifications, confidentialité, accessibilité, mode gardien). Dans le projet actuel :

- **Types de haine, types de contenu, action par défaut, sensibilité, langue, notifications, sync cloud, export / suppression des données** : couverts par le frontend (Settings / AIParameters, PrivacySettings) et le store.
- **Types de contenu (Texte, Image, Vocal, Vidéo)** : présents en settings web et dans le popup de l’extension ; le content script active/désactive texte, image et vocal selon les toggles (vidéo non implémentée côté détection).
- **Notifications multi-canaux (Push, Email, SMS, Vapi)** : décrites dans param.txt mais **non implémentées** dans le code (pas de Firebase FCM, SendGrid, Twilio, Vapi).

---

## 5. Points forts

- Architecture claire : frontend / server / extension / Python séparés.
- Auth multiple : email+password et Google (web + extension).
- Dashboard riche : stats, graphiques, historique, stats « aujourd’hui ».
- Extension riche : texte, images, messages reçus, vocal, réglages par type de contenu.
- Sécurité backend : JWT, rate limit, helmet, CORS, validation.
- i18n (5 langues) et thème cohérent (purple/blue).

---

## 6. Points d’attention et améliorations possibles

| Sujet | État | Suggestion |
|-------|------|------------|
| Typo dossier | `extenxion` | Renommer en `extension` et mettre à jour docs/README. |
| Sync paramètres | Web vs extension indépendants | Optionnel : API ou message extension pour synchroniser contentTypes depuis le dashboard. |
| Détection vidéo | Non implémentée | Ajouter un flux dédié (ex. analyse de sous-titres ou métadonnées) si requis. |
| Page DetectionAnalysis | Analyse locale (mock) | Brancher sur `POST /api/classify/text` (et image/audio si exposés) quand le service Python est utilisé. |
| API frontend | Mélange `/api` et `VITE_API_URL` | Uniformiser (tout en relatif derrière proxy en dev, ou tout en absolu avec `VITE_API_URL`). |
| Tests | Aucun test référencé | Ajouter tests unitaires (stores, utils) et e2e (auth, envoi de log). |
| Notifications | Absentes | Implémenter selon param.txt (Firebase FCM, email, etc.) si besoin produit. |
| Python optionnel | Classify échoue si Python down | Déjà géré par des réponses 503 ; côté frontend, prévoir fallback ou message clair. |

---

## 7. Démarrage rapide (rappel)

```bash
# Backend
cd server && npm install && npm run dev   # http://localhost:5000

# Frontend
cd frontend && npm install && npm run dev # http://localhost:5173, proxy /api → 5000

# Optionnel : Python classifier
cd python && pip install -r requirements.txt && uvicorn api:app --reload  # http://localhost:8000

# Extension
# Charger le dossier extenxion/ en mode “extension non empaquetée” dans chrome://extensions
```

Variables d’environnement importantes : `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`, `GOOGLE_CLIENT_ID` (et côté extension, client_id OAuth2), optionnel `PYTHON_API_URL`.

---

## 8. Résumé

Le projet **CalmBeforeSend / Hate to Harmony** est une application complète (web + extension Chrome) pour la détection et la transformation des contenus haineux, avec tableau de bord, paramètres avancés et persistance en base. L’analyse IA avancée (Groq, Hume) est déléguée à un service Python optionnel. La structure est saine ; les prochaines étapes utiles sont : alignement des noms (extension), synchronisation optionnelle des paramètres, implémentation des notifications si besoin, et couverture par des tests.
