# Automatismes PAC Vitocal (package Home Assistant)

Ce dossier contient deux fichiers à copier dans ta configuration Home Assistant :

| Fichier | Où le mettre | Rôle |
|---|---|---|
| `packages/pac_vitocal.yaml` | `/config/packages/` | réglages, capteurs calculés, automatisations |
| `custom_templates/pac_rosee.jinja` | `/config/custom_templates/` | liste des sondes et calcul du point de rosée |

La carte Vitocal affiche l'état de ces automatismes dans le panneau **Automatismes** (onglet Schéma), avec l'explication en clair de la dernière action.

## Installation

1. Copier les deux fichiers aux emplacements ci-dessus.
2. Dans `configuration.yaml`, si ce n'est pas déjà fait :
   ```yaml
   homeassistant:
     packages: !include_dir_named packages
   ```
3. **Outils de développement → YAML → Vérifier la configuration**, puis redémarrer Home Assistant.
4. **Désactiver tes anciennes automatisations** « protection condensation » et « Loi d'eau IA » : sinon deux automatisations agissent sur la PAC en même temps et se contredisent.
5. Vérifier les noms d'entités en tête du package (climat, départ, extérieur, décalage de courbe, météo) s'ils diffèrent chez toi.

Au premier démarrage, l'automatisation « Réglages par défaut » remplit les réglages avec les valeurs conseillées. Ensuite elle ne touche plus à ce que tu as modifié.

### Variante sans YAML (entrées créées dans l'interface)

Les mêmes automatismes peuvent être créés depuis l'interface (Paramètres → Appareils et services → Entrées, puis Automatisations), sans package. La carte reconnaît ces noms d'entités :

| Entité | Type | Valeur conseillée |
|---|---|---|
| `sensor.pac_marge_rosee` | entrée Modèle (capteur) : départ − point de rosée | — |
| `input_number.pac_marge_securite_rosee` | nombre, K | 2 |
| `input_number.pac_duree_arret_condensation` | nombre, min | 60 |
| `timer.pac_arret_condensation` | minuterie, « restaurer » coché | 1:00:00 |
| `counter.pac_arrets_condensation_jour` | compteur | 0 |
| `input_text.pac_condensation_etat`, `input_text.pac_mode_avant_arret` | texte (255 / 40 car.) | vide |
| `input_boolean.loi_d_eau_ia` | interrupteur de la loi d'eau anticipée | **off** |
| `input_number.pac_anticipation_seuil` / `_gain` / `_max` / `_horizon` | nombres | 2 °C / 0,5 / 2 K / 2 h |
| `input_number.pac_anticipation_bonus` | nombre −4 à 4, état interne | **0** (à régler juste après la création : un nombre créé démarre à son minimum) |
| `input_text.pac_anticipation_etat` | texte (255 car.) | vide |

Un point de rosée moyen déjà existant (par exemple une entrée Modèle sur tes sondes) peut remplacer `sensor.pac_point_de_rosee_maison` : la carte essaie d'abord `sensor.temperaure_point_de_rosee_chambre`, puis celui du package, sinon `entities: { dew_point: ... }`.

## 1. Point de rosée de la maison

**Pourquoi.** En rafraîchissement, l'eau froide du plancher ne doit pas descendre au point de rosée de l'air intérieur, sinon l'humidité condense sur le sol.

**Comment.** Pour chaque sonde (température + humidité) listée dans `pac_rosee.jinja`, le point de rosée est calculé avec la formule de Magnus (précision ±0,4 °C). `sensor.pac_point_de_rosee_maison` donne la **moyenne** des pièces, ou le **maximum** (pièce la plus humide, plus prudent) selon `input_select.pac_rosee_methode`. Ses attributs donnent le détail par pièce. Une sonde indisponible est ignorée.

`sensor.pac_marge_rosee` = température de départ − point de rosée maison. C'est la marge de sécurité contre la condensation.

**Modifier les sondes** : éditer la liste dans la macro `pieces()`, puis recharger les modèles personnalisés (Outils de développement → YAML).

Si tu avais déjà une entité de point de rosée moyen, tu peux la garder : indique-la à la carte avec `entities: { dew_point: sensor.ton_entite }` et remplace `sensor.pac_point_de_rosee_maison` par ton entité dans le package.

## 2. Protection condensation (amélioration de ton automatisme existant)

**Pourquoi.** Couper le rafraîchissement avant que le sol ne condense, puis le relancer automatiquement.

**Comment.**

| Étape | Ce qui se passe |
|---|---|
| Détection | La marge départ − rosée reste **sous le seuil (2 K) pendant 3 min** pendant que la PAC rafraîchit. Un contrôle toutes les 5 min couvre le cas où la marge était déjà trop faible au démarrage du froid. |
| Arrêt | Le mode actuel de la PAC est mémorisé, la PAC passe en mode **Arrêt** (`climate.set_hvac_mode: off`), une minuterie de **60 min** démarre, le compteur du jour augmente. |
| Reprise | À la fin de la minuterie, le mode mémorisé est restauré, **sauf si quelqu'un a changé le mode entre-temps**. Si la marge est toujours trop faible, un nouvel arrêt suit. |
| Désactivation | Couper `input_boolean.protection_condensation_plancher` pendant un arrêt relance la PAC tout de suite. |
| Arrêts répétés | Au 3e arrêt de la journée, une notification propose une solution durable : remonter la température de départ en rafraîchissement de 1 à 2 K, la consigne, ou la ventilation. |

**Ce qui est amélioré** : point de rosée moyen de toutes les sondes au lieu d'une seule, seuil et durée réglables sans toucher au YAML, minuterie qui survit à un redémarrage de Home Assistant (avec reprise si elle s'est terminée pendant le redémarrage), choix manuel respecté, compteur et notification, explication écrite à chaque étape.

**À vérifier chez toi** : avec ViCare, le mode Arrêt du climat arrête le chauffage/rafraîchissement et garde normalement l'eau chaude sanitaire. Si ta PAC se comporte autrement, change la variable `mode_arret` dans l'automatisation « arrêt ».

| Réglage | Défaut | Effet |
|---|---|---|
| `input_number.pac_marge_securite_rosee` | 2 K | plus haut = plus prudent, plus d'arrêts |
| `input_number.pac_duree_arret_condensation` | 60 min | durée de chaque arrêt |
| `input_select.pac_rosee_methode` | Moyenne | Maximum = se base sur la pièce la plus humide |

## 3. Loi d'eau anticipée (« loi d'eau IA ») — désactivée par défaut

**Pourquoi.** Un plancher chauffant met 2 à 4 h à réagir. Quand un coup de froid arrive, monter un peu la loi d'eau **avant** stocke la chaleur dans la dalle au bon moment, souvent quand l'air extérieur est encore doux (meilleur COP), au lieu de courir après le froid ensuite.

**Comment.** Toutes les 15 min, si `input_boolean.loi_d_eau_ia` est activé :

1. Lecture de la prévision horaire de `weather.lezigneux` à **+2 h**.
2. Baisse prévue = température extérieure actuelle − température prévue.
3. Si la baisse atteint **2 °C** : bonus = arrondi(0,5 × baisse), entre 1 K et **2 K maximum**, ajouté au décalage de la courbe de chauffe.
4. Le bonus est retiré quand la baisse prévue repasse sous 1 °C (seuil − 1 °C, pour éviter les allers-retours).

Exemple : 6 °C maintenant, 1,8 °C prévus dans 2 h → baisse 4,2 °C → bonus +2 K → décalage 4 → 6. Deux heures plus tard, plus de baisse prévue → décalage remis à 4.

**Sécurités** : désactivée par défaut, ne fait rien en rafraîchissement ni au-dessus de 16 °C dehors, ne change le décalage que si le bonus change (pas d'appels inutiles à l'API ViCare), respecte un changement manuel du décalage (la base est recalculée à chaque passage : décalage actuel − bonus appliqué), et retire le bonus dès que tu désactives la fonction. Le décalage reste dans les limites de l'entité ViCare.

Pendant que la fonction est active, la suggestion de loi d'eau de l'onglet Optimisation est en pause (les deux agiraient sur le même réglage).

| Réglage | Défaut | Effet |
|---|---|---|
| `input_number.pac_anticipation_horizon` | 2 h | jusqu'où regarder la prévision |
| `input_number.pac_anticipation_seuil` | 2 °C | baisse minimale pour agir |
| `input_number.pac_anticipation_gain` | 0,5 K/°C | bonus par degré de baisse |
| `input_number.pac_anticipation_max` | 2 K | bonus maximum |

## Suivre ce qui se passe

- **Carte Vitocal**, panneau Automatismes : état (Désactivée, En veille, Surveillance, PAC arrêtée, Bonus +N K), valeur en direct (marge, temps avant reprise, décalage = base + bonus) et explication de la dernière action. Un clic sur une ligne ouvre l'historique.
- `input_text.pac_condensation_etat` et `input_text.pac_anticipation_etat` : la dernière action en une phrase (heure, valeurs, raison).
- **Journal** : une ligne détaillée par action, avec toutes les valeurs utilisées.
- **Automatisations** : chaque automatisation a une description POURQUOI / COMMENT / RÉGLAGES, et chaque étape un nom lisible dans la trace d'exécution.
