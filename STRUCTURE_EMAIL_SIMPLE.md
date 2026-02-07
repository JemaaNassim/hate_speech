# 📧 Structure Email Simplifiée

## ✅ Changement Effectué

**Avant :** L'extension envoyait tout le HTML de l'email (très long, complexe)

**Maintenant :** L'extension envoie seulement les variables simples, et **n8n construit le HTML**

## 📦 Variables Envoyées au Webhook n8n

```json
{
  "recipientEmail": "user@example.com",
  "platform": "facebook",
  "hateType": "racism",
  "severity": "high",
  "content": "Message haineux détecté",
  "suggestion": "Message positif suggéré",
  "dashboardUrl": "http://localhost:5173/dashboard"
}
```

## 🔧 Configuration n8n Requise

Dans votre workflow n8n, vous devez maintenant :

### 1. Recevoir les Variables

Le nœud Webhook reçoit :
- `{{ $json.recipientEmail }}`
- `{{ $json.platform }}`
- `{{ $json.hateType }}`
- `{{ $json.severity }}`
- `{{ $json.content }}`
- `{{ $json.suggestion }}`
- `{{ $json.dashboardUrl }}`

### 2. Construire le HTML dans n8n

Vous pouvez utiliser un nœud **"Code"** ou **"Function"** pour construire le HTML :

```javascript
// Dans un nœud Function n8n
const platformEmoji = {
  facebook: '📘',
  instagram: '📷',
  twitter: '🐦',
  tiktok: '🎵',
  youtube: '▶️',
  other: '🌐'
};

const hateTypeLabels = {
  racism: 'Racisme',
  sexism: 'Sexisme',
  lgbtq: 'LGBTQ+phobia',
  religious: 'Discrimination religieuse',
  disability: 'Handicap',
  other: 'Autre'
};

const severityColors = {
  high: { bg: '#fee2e2', border: '#dc2626', text: '#dc2626', label: '🚨 Sévérité Élevée' },
  medium: { bg: '#fef3c7', border: '#f59e0b', text: '#f59e0b', label: '⚠️ Sévérité Moyenne' },
  low: { bg: '#d1fae5', border: '#10b981', text: '#10b981', label: '✓ Sévérité Faible' }
};

const data = $input.first().json;
const severity = severityColors[data.severity] || severityColors.low;
const currentDate = new Date().toLocaleDateString('fr-FR', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
});

const emailBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 20px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">🛡️ Hate to Harmony</h1>
              <p style="margin: 10px 0 0 0; color: #e0e7ff; font-size: 16px;">Alerte de détection de contenu</p>
            </td>
          </tr>

          <!-- Badge de sévérité -->
          <tr>
            <td style="padding: 30px 30px 20px 30px;">
              <div style="background: ${severity.bg}; border-radius: 8px; padding: 15px; text-align: center; border: 2px solid ${severity.border};">
                <span style="font-size: 14px; font-weight: 600; color: ${severity.text}; text-transform: uppercase; letter-spacing: 1px;">
                  ${severity.label}
                </span>
              </div>
            </td>
          </tr>

          <!-- Informations -->
          <tr>
            <td style="padding: 0 30px 20px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding: 10px; background: #f9fafb; border-radius: 6px;">
                    <table width="100%">
                      <tr>
                        <td style="padding: 8px 0;">
                          <span style="color: #6b7280; font-size: 14px;">📅 Date :</span>
                          <span style="color: #111827; font-size: 14px; font-weight: 500; margin-left: 10px;">${currentDate}</span>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0;">
                          <span style="color: #6b7280; font-size: 14px;">${platformEmoji[data.platform] || '🌐'} Plateforme :</span>
                          <span style="color: #111827; font-size: 14px; font-weight: 500; margin-left: 10px; text-transform: capitalize;">${data.platform}</span>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 8px 0;">
                          <span style="color: #6b7280; font-size: 14px;">🏷️ Type :</span>
                          <span style="color: #111827; font-size: 14px; font-weight: 500; margin-left: 10px;">${hateTypeLabels[data.hateType] || 'Non spécifié'}</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Contenu détecté -->
          <tr>
            <td style="padding: 0 30px 20px 30px;">
              <div style="background: #fef2f2; border-left: 4px solid #dc2626; border-radius: 8px; padding: 20px; margin: 10px 0;">
                <h3 style="margin: 0 0 12px 0; color: #dc2626; font-size: 16px; font-weight: 600;">⚠️ Contenu détecté</h3>
                <p style="margin: 0; color: #991b1b; font-size: 14px; line-height: 1.6; font-style: italic;">"${data.content}"</p>
              </div>
            </td>
          </tr>

          <!-- Suggestion positive -->
          <tr>
            <td style="padding: 0 30px 20px 30px;">
              <div style="background: #f0fdf4; border-left: 4px solid #10b981; border-radius: 8px; padding: 20px; margin: 10px 0;">
                <h3 style="margin: 0 0 12px 0; color: #10b981; font-size: 16px; font-weight: 600;">✨ Suggestion positive</h3>
                <p style="margin: 0; color: #065f46; font-size: 14px; line-height: 1.6;">"${data.suggestion}"</p>
              </div>
            </td>
          </tr>

          <!-- Message explicatif -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <div style="background: #eff6ff; border-radius: 8px; padding: 20px; text-align: center;">
                <p style="margin: 0; color: #1e40af; font-size: 14px; line-height: 1.6;">
                  💡 Notre intelligence artificielle a détecté ce contenu potentiellement problématique et vous propose une alternative plus constructive et respectueuse.
                </p>
              </div>
            </td>
          </tr>

          <!-- Bouton d'action -->
          <tr>
            <td style="padding: 0 30px 40px 30px; text-align: center;">
              <a href="${data.dashboardUrl}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(102, 126, 234, 0.3);">
                📊 Voir mon tableau de bord
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 13px;">
                <strong>Hate to Harmony</strong> - Projet Erasmus+ 2024-2026
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                Transformons la haine en harmonie, un message à la fois 💜
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

return {
  recipientEmail: data.recipientEmail,
  subject: `🚨 Alerte Hate to Harmony - Détection ${data.severity.toUpperCase()}`,
  emailBody: emailBody,
  heading: `Alerte de détection - ${data.platform}`,
  buttonText: "Voir mon tableau de bord",
  buttonUrl: data.dashboardUrl
};
```

### 3. Envoyer l'Email

Le nœud Email utilise ensuite :
- **To** : `{{ $json.recipientEmail }}`
- **Subject** : `{{ $json.subject }}`
- **HTML** : `{{ $json.emailBody }}`

## 🎯 Avantages

✅ **Code plus simple** dans l'extension
✅ **Plus facile à modifier** le design (dans n8n, pas dans le code)
✅ **Moins de données** envoyées par l'extension
✅ **Centralisation** du template email dans n8n
✅ **Logs plus clairs** avec console.log détaillés

## 🧪 Test

1. Ouvrir `extenxion/test-notifications.html`
2. Entrer votre email
3. Cliquer sur "Envoyer Email de Test"
4. Vérifier les logs dans la console du navigateur
5. Vérifier votre boîte email

## 📊 Logs Ajoutés

Dans l'extension (Service Worker), vous verrez maintenant :

```
🔔 [NOTIFICATION] Fonction sendNotification appelée
🔔 [NOTIFICATION] detectionData: {...}
🔔 [NOTIFICATION] Auth info: {...}
🔔 [NOTIFICATION] Préférences: {...}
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

## 🔍 Debugging

Si l'email n'arrive pas :

1. **Vérifier les logs de l'extension** (Service Worker)
2. **Vérifier les logs de n8n** (Onglet Executions)
3. **Vérifier que n8n construit bien le HTML** (nœud Function)
4. **Vérifier les credentials email** dans n8n
5. **Vérifier les spams**

---

**Maintenant, configurez votre workflow n8n pour construire le HTML à partir des variables !**
