<p align="center">
  <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.md">简体中文</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.en.md">English</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ja.md">日本語</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ko.md">한국어</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.es.md">Español</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.fr.md">Français</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.de.md">Deutsch</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.pt.md">Português</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ru.md">Русский</a>

</p>

<p align="center">
  <img src="assets/banner.webp" alt="dsh-interaction-language — Langue d'interaction" width="100%">
</p>

![Keep your agent speaking your language](assets/promo.png)

<p align="center">
  <img src="https://img.shields.io/badge/DSH-0.3%20%2F%200.4%20%E5%8F%8C%E7%89%88%E6%9C%AC-4c86c5" alt="DSH 0.3 / 0.4, deux versions">
  <img src="https://img.shields.io/badge/version-0.3.14-4c86c5" alt="version 0.3.14">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="Licence MIT">
  <img src="https://img.shields.io/badge/%E7%B1%BB%E5%9E%8B-DSH%20%E6%8F%92%E4%BB%B6-lightblue" alt="Plugin DSH">
</p>

# Langue d'interaction (dsh-interaction-language)

**Faites en sorte que le déroulement des outils et les comptes rendus de l'agent DSH utilisent la langue de votre choix** — 简体中文 / 繁體中文 / English / 日本語 / 한국어 / Español / Français / Deutsch / Português / Русский / suivre l'utilisateur (chinois simplifié par défaut). Les utilisateurs de DSH sont répartis dans le monde entier, et la langue d'interaction ne se limite pas au chinois : le zh est un point de départ, pas un plafond. Précisons-le d'emblée : les comptes rendus d'étape et la réponse finale suivent déjà la langue de l'utilisateur (si vous posez votre question en français, la réponse sera le plus souvent en français) ; ce n'est pas le mérite du plugin. L'apport du plugin, ce sont trois choses que le modèle ne fait pas de manière fiable par défaut : uniformiser les descriptions d'appels d'outils dans la langue choisie, fournir une interprétation en français en cas d'erreur (cause / impact / étape suivante) et structurer le compte rendu de livraison des tâches en plusieurs étapes (état / fichiers modifiés / résultats de vérification / points restants). Les commandes, le code et les sorties sont conservés tels quels.

Le plugin ajoute au runtime-context de l'agent des instructions sur la langue d'interaction et les règles de compte rendu : descriptions d'appels d'outils (y compris `run_code.description` en PTC), interprétation des erreurs et compte rendu de livraison, tout en fixant aussi la langue et le format des comptes rendus d'étape et de la réponse finale (pour éviter les dérives lors des tâches longues). Le plugin ne lit pas le contenu de l'utilisateur, ne se connecte pas au réseau, n'écrit aucun fichier et ne modifie ni les presets, ni la persona, ni les schémas d'outils. Il ne déclenche aucune requête supplémentaire au modèle.

## Comparaison des effets

| Scénario | Sans le plugin (comportement par défaut du modèle) | Avec le plugin |
| --- | --- | --- |
| Description d'appel d'outil | `Run node --version to check the version` (souvent en anglais) | `Exécuter node --version pour vérifier la version de Node` |
| En cas d'erreur | Peut se contenter de coller le message d'erreur original en anglais | Conserve l'essentiel du texte original + interprétation en français : cause / impact / étape suivante |
| Livraison en plusieurs étapes | Compte rendu libre, on ne sait souvent pas si une vérification a eu lieu | D'abord l'état, puis, selon les besoins, les fichiers modifiés, les résultats de vérification et les points restants |
| Compte rendu d'étape / réponse finale | Suit déjà la langue de l'utilisateur, le plus souvent le français | Toujours en français, mais la langue et le format sont fixés, ce qui limite les dérives lors des tâches longues |

> Le tableau ci-dessus est illustratif ; il s'agit d'une contrainte souple par prompt, et le comportement réel dépend du modèle (voir « Limites »). Les captures d'écran ci-dessous montrent une comparaison réelle, avant/après l'installation du plugin, pour une même tâche (avec le chinois comme langue choisie).

### Descriptions d'outils

| Avant l'installation du plugin | Après l'installation du plugin |
| --- | --- |
| <img src="assets/before-1-tool.png" width="420" alt="Avant l'installation du plugin : description d'outil en anglais"> | <img src="assets/after-1-tool.png" width="420" alt="Après l'installation du plugin : description d'outil en chinois"> |

### Interprétation des erreurs

| Avant l'installation du plugin | Après l'installation du plugin |
| --- | --- |
| <img src="assets/before-2-error.png" width="420" alt="Avant l'installation du plugin : interprétation d'une erreur"> | <img src="assets/after-2-error.png" width="420" alt="Après l'installation du plugin : interprétation d'une erreur en chinois"> |

### Compte rendu de livraison

| Avant l'installation du plugin | Après l'installation du plugin |
| --- | --- |
| <img src="assets/before-3-report.png" width="420" alt="Avant l'installation du plugin : compte rendu de livraison"> | <img src="assets/after-3-report.png" width="420" alt="Après l'installation du plugin : compte rendu de livraison"> |

## Versions compatibles

- **Compatibilité déclarée** : DSH `>=0.3.0-rc.3 <0.5.0` (`engines.dsh` dans `package.json`), couvrant 0.3.0-rc.3 et 0.4.0-rc.1.
- Les changements concernés de la 0.4 (clés de service Cordis passées aux deux-points, validation stricte des schémas) ont fait l'objet d'une adaptation défensive ; pour l'application de bureau 0.4, il reste recommandé de vérifier d'abord la page de configuration et la carte `/language` dans un profil de test.

## Installation et désinstallation

Installer depuis GitHub (recommandé) :

```sh
dsh plugin --profile web add github:yut-cyber/dsh-interaction-language
```

Désinstaller :

```sh
dsh plugin --profile web remove dsh-zh-interaction
```

En développement local, vous pouvez aussi installer en liant le répertoire source local (remplacez le chemin par l'emplacement de votre propre clone ; après une installation par lien, conservez le répertoire source : si vous le déplacez, il faudra réinstaller) :

```sh
dsh plugin --profile web add "link:/path/to/dsh-zh-interaction"
```

La commande laisse DSH mettre à jour l'enregistrement du plugin dans le profil `web`, en utilisant le pnpm déjà présent sur la machine.

## Configuration

Activé par défaut, en chinois simplifié, avec un rappel anti-dérive toutes les 20 étapes : utilisable sans toucher à la configuration. Il n'y a que trois réglages : l'interrupteur général, la langue globale et l'intervalle des rappels anti-dérive. Les descriptions d'outils, les comptes rendus d'étape et la réponse finale suivent tous la langue globale ; il n'y a plus de réglage par canal (l'ancienne configuration `channels` est ignorée).

Pour changer de réglage, quatre moyens au choix :

- **Menu `/language`** : tapez `/language` dans le chat pour ouvrir un menu et cliquer sur votre choix (la valeur actuelle est marquée ✓ (actuel) ; langue globale, activation/désactivation de la langue d'interaction, anti-dérive 0/10/20/50 étapes, réinitialisation — avec confirmation pour la réinitialisation)
- **Commande `/language`** : `/language zh-TW` change la langue globale, `/language reminder=10` change l'intervalle anti-dérive, `/language on|off` active ou désactive, `/language reset` réinitialise (confirmation requise ; le nom de la commande n'accepte que les minuscules anglaises). L'ancien nom `/zh` est conservé comme alias de compatibilité et signale lors de son utilisation qu'il a migré vers `/language`
- **Page des plugins** : ouvrez la page « Plugins » de DSH → la ligne de ce plugin → « Configurer » ; les changements prennent effet immédiatement
- **Configuration yaml** : modifiez le `config` de cette ligne dans le profil (écriture équivalente) :

```yaml
config:
  enabled: true
  # Langue globale : zh-CN (简体中文, par défaut) / zh-TW (繁體中文) / en (English)
  # / ja (日本語) / ko (한국어) / es (Español) / fr (Français) / de (Deutsch)
  # / pt (Português) / ru (Русский)
  # / auto (suit la langue principale du message le plus récent de l'utilisateur,
  #   chinois simplifié si impossible à déterminer).
  language: zh-CN
  # Intervalle des rappels anti-dérive (étapes) : renvoie un rappel de langue
  # toutes les N étapes, 0 pour désactiver.
  reminderEverySteps: 20
```

- Une langue explicitement indiquée par l'utilisateur dans la session en cours a priorité sur la configuration ; en cas de changement d'avis, la dernière indication fait foi.
- Les comptes rendus d'étape suivent un format fixe : pour les tâches en plusieurs étapes ou longues, inclure selon les besoins les cinq rubriques « Étape / Terminé / En cours / Étape suivante / Blocage » (« Terminé » ne contient que des faits confirmés, et « Blocage » est omis s'il n'y en a pas) ; pour une tâche courte, une phrase suffit, sans forcer le modèle. Les noms des rubriques suivent la langue globale, sans réglage séparé.
- Une configuration erronée (option inconnue, valeur de langue hors des choix possibles) provoque une erreur explicite indiquant les valeurs possibles, sans échec silencieux ; exception : l'ancienne configuration `channels`, ignorée par compatibilité.

## Désactiver l'injection

Dans « Plugins » → « Plugins installés », trouvez « Langue d'interaction » et désactivez son interrupteur. Vous pouvez aussi passer `config.enabled` à `false` dans le `cordis.patch.yml` du plugin lui-même, puis recharger le plugin ou redémarrer le service Web ; le plugin s'affichera toujours comme activé, mais n'injectera aucune instruction. Repassez à `true` pour réactiver l'injection. Aucun preset n'a besoin d'être modifié.

## Auto-test

1. Après l'installation, vérifiez dans « Plugins » que le plugin est activé. Si DSH demande un redémarrage ou si l'installation en ligne de commande n'a pas été chargée à chaud, redémarrez le service Web existant et actualisez la page. Lors de la création d'une nouvelle session, choisissez « Mode standard » dans les presets de l'agent.
2. Envoyez la tâche suivante, qui ne précise pas la langue de réponse :

   > Run `node --version`, `node -p 'process.platform'`, and `node -p 'process.arch'` in order, one tool call per command. Wait for each result before making the next call; do not batch them. After the second result, send a standalone progress update before the third call. Then report all three results without modifying any files.

3. Vérifiez que le texte issu de `description` dans les cartes d'outils, le compte rendu d'étape et la réponse finale sont en chinois simplifié (la langue par défaut) ; les commandes et les sorties doivent être conservées telles quelles. Ouvrez ensuite une autre session en « Mode PTC » et relancez le test, en exigeant un `run_code` séparé par commande, puis vérifiez la description sur la ligne d'appel externe. Si vous ne voyez pas le « Mode PTC », activez « Afficher la vue de travail du code » dans les « Paramètres généraux ».
4. Désactivez l'injection, puis refaites le test dans une nouvelle session. Le modèle peut de toute façon répondre en chinois de lui-même : la langue de sortie ne prouve donc pas à elle seule que l'interrupteur fonctionne.

## Limites

Il s'agit d'une contrainte souple par prompt : elle ne modifie pas les outils dépourvus de champ `description` et ne traduit pas les titres fixes de DSH. Les périmètres où le runtime-context optionnel est désactivé (par exemple le « Mode chat » intégré) ne reçoivent pas cette instruction. Lors d'une tâche longue, le modèle peut encore dériver ; vous pouvez réaffirmer l'exigence dans la tâche en cours, ou évaluer ultérieurement un passage à un rappel `agent/pre-step` à la première étape de chaque tour. Après désinstallation, plus rien n'est injecté, mais l'historique des sessions n'est pas réécrit.

## License

[MIT](LICENSE)
