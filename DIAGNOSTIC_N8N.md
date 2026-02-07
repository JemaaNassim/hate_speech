# 🔍 Diagnostic n8n - Email Non Reçu

## ✅ Ce qui Fonctionne

- ✅ Le webhook n8n répond (Status 200 OK)
- ✅ L'URL du webhook est correcte
- ✅ Les données sont envoyées correctement
- ✅ Pas d'erreur de connexion

## ❌ Le Problème

**Vous ne recevez pas l'email** → Le problème est dans votre workflow n8n

## 🎯 Actions à Faire dans n8n

### 1. Vérifier que le Workflow est Activé

1. Ouvrir n8n : https://dentalteams2025.app.n8n.cloud
2. Trouver votre workflow "email-sender"
3. Vérifier qu'il y a un **toggle vert "Active"** en haut à droite
4. Si c'est gris "Inactive", cliquer dessus pour l'activer

### 2. Vérifier les Exécutions

1. Dans n8n, aller dans l'onglet **"Executions"** (en haut)
2. Vous devriez voir les exécutions récentes
3. Cliquer sur la dernière exécution
4. Vérifier s'il y a des erreurs (icônes rouges)

**Ce que vous devriez voir :**
- ✅ Webhook reçu (vert)
- ✅ Email envoyé (vert)

**Si vous voyez du rouge :**
- ❌ Erreur dans le nœud email
- Lire le message d'erreur

### 3. Vérifier la Configuration du Nœud Email

Dans votre workflow n8n :

1. Cliquer sur le nœud **"Send Email"** ou **"Gmail"**
2. Vérifier les champs :
   - **To Email** : `{{ $json.recipientEmail }}`
   - **Subject** : `{{ $json.subject }}`
   - **Email Type** : HTML
   - **HTML** : `{{ $json.emailBody }}`

3. Vérifier les **Credentials** :
   - Cliquer sur "Credentials"
   - Vérifier que les identifiants sont valides
   - Tester la connexion

### 4. Vérifier les Credentials Email

**Si vous utilisez Gmail :**
- Vous devez utiliser un **App Password**, pas votre mot de passe normal
- Aller sur : https://myaccount.google.com/apppasswords
- Créer un nouveau mot de passe d'application
- L'utiliser dans n8n

**Si vous utilisez SMTP :**
- Vérifier le serveur SMTP
- Vérifier le port (587 ou 465)
- Vérifier le username/password

### 5. Tester Manuellement dans n8n

1. Dans votre workflow, cliquer sur le nœud **Webhook**
2. Cliquer sur **"Execute Node"** (bouton play)
3. Entrer des données de test :
```json
{
  "recipientEmail": "jemaanassim480@gmail.com",
  "subject": "Test n8n",
  "emailBody": "<h1>Test</h1><p>Ceci est un test</p>",
  "heading": "Test",
  "buttonText": "Cliquer",
  "buttonUrl": "http://test.com"
}
```
4. Cliquer sur "Execute"
5. Vérifier si l'email arrive

## 🔧 Configuration n8n Recommandée

### Structure du Workflow

```
[Webhook Trigger]
    ↓
[Send Email (Gmail/SMTP)]
```

### Configuration du Webhook

- **HTTP Method** : POST
- **Path** : email-sender
- **Response Mode** : When Last Node Finishes
- **Response Data** : First Entry JSON

### Configuration du Nœud Email (Gmail)

- **Resource** : Message
- **Operation** : Send
- **To** : `={{ $json.recipientEmail }}`
- **Subject** : `={{ $json.subject }}`
- **Email Type** : HTML
- **Message (HTML)** : `={{ $json.emailBody }}`

### Configuration du Nœud Email (SMTP)

- **From Email** : votre-email@gmail.com
- **To Email** : `={{ $json.recipientEmail }}`
- **Subject** : `={{ $json.subject }}`
- **Email Type** : HTML
- **Text** : `={{ $json.emailBody }}`

## 🐛 Erreurs Courantes

### Erreur : "Invalid credentials"

**Solution :**
- Utiliser un App Password pour Gmail
- Vérifier username/password pour SMTP

### Erreur : "Authentication failed"

**Solution :**
- Activer "Less secure app access" (Gmail)
- Ou utiliser OAuth2 (recommandé)

### Erreur : "Recipient address rejected"

**Solution :**
- Vérifier que l'email destinataire est valide
- Vérifier que le champ `recipientEmail` est bien mappé

### Pas d'erreur mais pas d'email

**Solutions possibles :**
1. Vérifier les **spams/courrier indésirable**
2. Vérifier que le workflow est **activé**
3. Vérifier les **logs d'exécution** dans n8n
4. Tester avec un autre email

## 📊 Checklist de Vérification

- [ ] Workflow activé (toggle vert)
- [ ] Credentials email configurés
- [ ] Credentials testés et valides
- [ ] Nœud email configuré avec les bons champs
- [ ] Exécutions visibles dans l'onglet "Executions"
- [ ] Pas d'erreurs dans les exécutions
- [ ] Email de test manuel fonctionne
- [ ] Vérifier les spams

## 🎯 Test Rapide

### Dans n8n :

1. Ouvrir le workflow
2. Cliquer sur "Execute Workflow" (en bas à droite)
3. Envoyer une requête depuis la page de test
4. Regarder l'exécution en temps réel
5. Vérifier chaque nœud (vert = succès, rouge = erreur)

## 📝 Alternative : Utiliser un Service Email

Si n8n ne fonctionne pas, vous pouvez utiliser :

### Option 1 : SendGrid (Gratuit jusqu'à 100 emails/jour)

1. Créer un compte : https://sendgrid.com
2. Obtenir une API Key
3. Modifier le code pour utiliser SendGrid

### Option 2 : Mailgun (Gratuit jusqu'à 5000 emails/mois)

1. Créer un compte : https://mailgun.com
2. Obtenir une API Key
3. Modifier le code pour utiliser Mailgun

### Option 3 : Nodemailer (Direct depuis Python)

Modifier `python/notification_service.py` pour envoyer des emails directement.

## 🆘 Besoin d'Aide ?

**Informations à fournir :**
1. Screenshot de votre workflow n8n
2. Screenshot de l'onglet "Executions"
3. Message d'erreur (si présent)
4. Configuration du nœud email (sans les credentials)

---

**Prochaine étape :** Vérifier votre workflow n8n et les credentials email
