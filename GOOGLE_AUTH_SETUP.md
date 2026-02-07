# 🔐 Configuration Google OAuth2 pour l'Extension

## 📋 Étapes Complètes

### 1️⃣ Créer un Projet Google Cloud

1. Aller sur : https://console.cloud.google.com/
2. Se connecter avec votre compte Google
3. Cliquer sur le sélecteur de projet (en haut)
4. Cliquer sur **"New Project"**
5. Nom du projet : **Hate to Harmony**
6. Cliquer sur **"Create"**

### 2️⃣ Configurer l'Écran de Consentement OAuth

1. Dans le menu ☰, aller sur **"APIs & Services"** → **"OAuth consent screen"**
2. Choisir **"External"** (pour tester avec n'importe quel compte Google)
3. Cliquer sur **"Create"**

**Page 1 - App information :**
- App name : **Hate to Harmony**
- User support email : votre email
- App logo : (optionnel)
- Application home page : `http://localhost:5173`
- Application privacy policy : `http://localhost:5173/privacy`
- Application terms of service : `http://localhost:5173/terms`
- Authorized domains : (laisser vide pour le test)
- Developer contact : votre email
- Cliquer sur **"Save and Continue"**

**Page 2 - Scopes :**
- Cliquer sur **"Add or Remove Scopes"**
- Sélectionner :
  - ✅ `openid`
  - ✅ `email`
  - ✅ `profile`
- Cliquer sur **"Update"**
- Cliquer sur **"Save and Continue"**

**Page 3 - Test users :**
- Cliquer sur **"Add Users"**
- Ajouter votre email : `jemaanassim480@gmail.com`
- Cliquer sur **"Add"**
- Cliquer sur **"Save and Continue"**

**Page 4 - Summary :**
- Vérifier les informations
- Cliquer sur **"Back to Dashboard"**

### 3️⃣ Créer les Credentials OAuth2

1. Dans le menu, aller sur **"APIs & Services"** → **"Credentials"**
2. Cliquer sur **"+ Create Credentials"** (en haut)
3. Sélectionner **"OAuth client ID"**

**Configuration :**
- Application type : **Chrome Extension**
- Name : **Hate to Harmony Extension**
- Item ID : (laisser vide pour l'instant)
- Cliquer sur **"Create"**

### 4️⃣ Copier le Client ID

Une fenêtre s'ouvre avec :
```
Client ID: 123456789-abcdefghijklmnop.apps.googleusercontent.com
```

**Copier ce Client ID !**

### 5️⃣ Mettre à Jour le Manifest

Ouvrir `extenxion/manifest.json` et remplacer :

```json
"oauth2": {
  "client_id": "VOTRE_NOUVEAU_CLIENT_ID.apps.googleusercontent.com",
  "scopes": ["openid", "email", "profile"]
}
```

Par votre vrai Client ID :

```json
"oauth2": {
  "client_id": "123456789-abcdefghijklmnop.apps.googleusercontent.com",
  "scopes": ["openid", "email", "profile"]
}
```

### 6️⃣ Obtenir l'Extension ID

1. Aller sur `chrome://extensions/`
2. Activer le **"Developer mode"** (en haut à droite)
3. Trouver "Hate to Harmony"
4. Copier l'**ID** (ressemble à : `abcdefghijklmnopqrstuvwxyz123456`)

### 7️⃣ Ajouter l'Extension ID dans Google Cloud

1. Retourner sur Google Cloud Console
2. Aller sur **"APIs & Services"** → **"Credentials"**
3. Cliquer sur votre OAuth client ID
4. Dans **"Item ID"**, coller l'Extension ID
5. Cliquer sur **"Save"**

### 8️⃣ Recharger l'Extension

1. Aller sur `chrome://extensions/`
2. Cliquer sur le bouton **"Reload"** 🔄 pour "Hate to Harmony"
3. Tester la connexion Google

## 🧪 Tester la Connexion

1. Cliquer sur l'icône de l'extension
2. Cliquer sur **"Sign in with Google"**
3. Choisir votre compte Google
4. Accepter les permissions
5. Vous êtes connecté ! ✅

## 🚨 Erreurs Courantes

### Erreur : "bad client id"

**Cause :** Le client ID n'est pas valide ou n'est pas configuré correctement

**Solution :**
1. Vérifier que le client ID dans `manifest.json` est correct
2. Vérifier que l'Extension ID est ajouté dans Google Cloud Console
3. Recharger l'extension

### Erreur : "redirect_uri_mismatch"

**Cause :** L'Extension ID ne correspond pas

**Solution :**
1. Copier le bon Extension ID depuis `chrome://extensions/`
2. Le mettre à jour dans Google Cloud Console
3. Recharger l'extension

### Erreur : "access_denied"

**Cause :** L'utilisateur n'est pas dans la liste des test users

**Solution :**
1. Aller sur Google Cloud Console
2. **"OAuth consent screen"** → **"Test users"**
3. Ajouter l'email de l'utilisateur
4. Réessayer

## 📝 Résumé des Informations Nécessaires

| Information | Où la trouver | Exemple |
|-------------|---------------|---------|
| Client ID | Google Cloud Console → Credentials | `123456789-abc.apps.googleusercontent.com` |
| Extension ID | `chrome://extensions/` | `abcdefghijklmnopqrstuvwxyz123456` |
| Test User Email | Votre email Google | `jemaanassim480@gmail.com` |

## 🎯 Checklist

- [ ] Projet Google Cloud créé
- [ ] OAuth consent screen configuré
- [ ] Scopes ajoutés (openid, email, profile)
- [ ] Test user ajouté
- [ ] OAuth client ID créé
- [ ] Client ID copié
- [ ] Client ID mis dans `manifest.json`
- [ ] Extension ID copié
- [ ] Extension ID ajouté dans Google Cloud
- [ ] Extension rechargée
- [ ] Connexion testée

---

**Une fois configuré, donnez-moi votre nouveau Client ID et je le mettrai dans le manifest !**
