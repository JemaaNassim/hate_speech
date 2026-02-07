# 🔍 Comment Voir les Logs de l'Extension

## 📊 Logs Actuels (Console Facebook)

Ce que vous voyez dans la console de Facebook :
```
[DEBUG] Sending detection to background: {word: 'hate', hateType: 'other', platform: 'facebook'}
✅ Background response: {success: true, data: {…}}
```

**Problème :** Ces logs montrent seulement que la détection est envoyée, mais pas si l'email est envoyé !

## 🎯 Voir les Logs Complets (Service Worker)

### Étape 1 : Ouvrir la Console du Service Worker

1. Ouvrir Chrome
2. Aller sur `chrome://extensions/`
3. Trouver "Hate to Harmony"
4. Cliquer sur **"Inspecter les vues : service worker"**
5. Une nouvelle fenêtre DevTools s'ouvre

### Étape 2 : Voir les Logs Détaillés

Dans cette console, vous verrez TOUS les logs détaillés :

```
🔍 [DETECTION] Action reçue: viewed
⏭️ [DETECTION] Action != 'accepted' ('viewed') - Pas de notification
```

ou si vous acceptez la suggestion :

```
🔍 [DETECTION] Action reçue: accepted
✅ [DETECTION] Action = 'accepted' - Envoi de notification
🔔 [NOTIFICATION] Fonction sendNotification appelée
🔔 [NOTIFICATION] detectionData: {...}
🔔 [NOTIFICATION] Auth info: {hasToken: true, userId: "...", userEmail: "..."}
🔔 [NOTIFICATION] Préférences: {email: true, phone: false, push: true}
✅ [NOTIFICATION] Au moins une notification est activée
🔔 [NOTIFICATION] Sévérité déterminée: high
📧 [EMAIL] Vérification conditions - email activé: true userEmail: user@example.com
✅ [EMAIL] Conditions remplies - Préparation de l'email
📧 [EMAIL] Payload préparé: {...}
📧 [EMAIL] URL webhook: https://dentalteams2025.app.n8n.cloud/webhook/email-sender
📧 [EMAIL] Envoi en cours...
📧 [EMAIL] Réponse reçue - Status: 200 OK
✅ [EMAIL] Email envoyé avec succès!
```

## ⚠️ Pourquoi Vous Ne Recevez Pas d'Email

D'après vos logs actuels :
```
[DEBUG] Sending detection to background: {word: 'hate', hateType: 'other', platform: 'facebook'}
✅ Background response: {success: true, data: {…}}
```

**Le problème :** L'action est "viewed" (détection seulement), pas "accepted" (suggestion acceptée).

### Pour Recevoir un Email :

1. ✅ Détecter un mot haineux (vous l'avez fait)
2. ⚠️ **Cliquer sur l'icône d'alerte dans le toast** (vous ne l'avez pas fait)
3. ✅ Accepter la suggestion
4. 📧 L'email sera envoyé !

## 🧪 Test Complet

### Sur Facebook :

1. Taper "I hate you"
2. Un toast apparaît avec ⚠️
3. **Cliquer sur ⚠️**
4. Une suggestion apparaît
5. **Accepter la suggestion**
6. Ouvrir la console du Service Worker
7. Voir les logs détaillés
8. Vérifier votre email

### Avec la Page de Test :

1. Ouvrir `extenxion/test-notifications.html`
2. Entrer votre email
3. Cliquer sur "Envoyer Email de Test"
4. Ouvrir la console du navigateur (F12)
5. Voir les logs :
   ```
   📧 Envoi payload: {...}
   📧 Réponse: 200 OK
   ```
6. Vérifier votre email

## 📋 Checklist de Diagnostic

### 1. Vérifier que l'extension est chargée
- [ ] Aller sur `chrome://extensions/`
- [ ] "Hate to Harmony" est présent
- [ ] Toggle activé (bleu)

### 2. Recharger l'extension
- [ ] Cliquer sur le bouton "Recharger" 🔄
- [ ] Recharger la page Facebook

### 3. Ouvrir la console du Service Worker
- [ ] Cliquer sur "Inspecter les vues : service worker"
- [ ] Console ouverte

### 4. Tester la détection
- [ ] Taper un mot haineux sur Facebook
- [ ] Toast apparaît
- [ ] **Cliquer sur ⚠️**
- [ ] Accepter la suggestion

### 5. Vérifier les logs
- [ ] Voir "🔍 [DETECTION] Action reçue: accepted"
- [ ] Voir "✅ [EMAIL] Email envoyé avec succès!"
- [ ] Pas d'erreurs rouges

### 6. Vérifier l'email
- [ ] Boîte de réception
- [ ] Spams
- [ ] Promotions (Gmail)

## 🚨 Si Vous Voyez des Erreurs

### Erreur : "Notifications désactivées"
```
❌ [NOTIFICATION] Notifications désactivées - email: false phone: false
```

**Solution :** Activer les notifications email dans les paramètres de l'application

### Erreur : "Email non envoyé - Raisons"
```
⏭️ [EMAIL] Email non envoyé - Raisons:
   - Email activé: false
   - User email: undefined
```

**Solution :** 
1. Se connecter à l'application
2. Activer les notifications email dans les paramètres

### Erreur : "Erreur envoi - Status: 500"
```
❌ [EMAIL] Erreur envoi - Status: 500
❌ [EMAIL] Erreur détails: Internal Server Error
```

**Solution :** Problème dans le workflow n8n - vérifier les exécutions dans n8n

## 📸 Screenshots Utiles

### 1. Console du Service Worker
![Service Worker Console](https://via.placeholder.com/800x400?text=Service+Worker+Console)

### 2. Logs Détaillés
![Detailed Logs](https://via.placeholder.com/800x400?text=Detailed+Logs)

### 3. Toast avec ⚠️
![Toast Warning](https://via.placeholder.com/800x400?text=Toast+with+Warning+Icon)

## 🎯 Prochaines Étapes

1. **Maintenant :** Ouvrir la console du Service Worker
2. Tester sur Facebook en **acceptant** la suggestion
3. Voir les logs détaillés
4. Me dire ce que vous voyez !

---

**Important :** Les logs dans la console de Facebook ne montrent PAS si l'email est envoyé. Vous DEVEZ ouvrir la console du Service Worker !
