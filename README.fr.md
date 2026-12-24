# Vitocal Card

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz/)
[![Release](https://img.shields.io/github/v/release/Flost42600/vitocal-card)](https://github.com/Flost42600/vitocal-card/releases)
[![Licence : MIT](https://img.shields.io/badge/Licence-MIT-yellow.svg)](LICENSE)

Carte Lovelace animée pour pompe à chaleur **Viessmann Vitocal**, basée sur l'intégration officielle **ViCare** de Home Assistant. Elle affiche un schéma animé de toute l'installation et un onglet **Optimisation** qui analyse l'historique et propose des réglages de courbe de chauffe.

🇬🇧 [English version](README.md)

![Chauffage plancher](images/heating.png)

## Fonctions

- **Schéma animé** : maison avec température ambiante et consigne (couleur selon le confort), températures départ/retour sur le circuit actif (plancher ou ballon ECS), unité extérieure, circuit frigorifique, pompe, vanne 3 voies, ballon ECS, plancher chauffant/rafraîchissant.
- **Animations par mode** : chauffage plancher, production ECS, rafraîchissement (cycle inversé), dégivrage actif/passif, préparation/circulation, veille.
- **Onglet Optimisation** : suggestion de loi d'eau avec bouton *Appliquer*, consommation journalière et température extérieure moyenne, signature énergétique, COP selon la température extérieure, démarrages et cycles, PAC et solaire, bilan mensuel en kWh et €.
- **Eau chaude sanitaire** : nombre de douches disponibles et avant la prochaine relance, durée moyenne d'une charge complète et heure de fin de la charge en cours, habitudes de puisage détectées et conseils de préchauffage. Activable ou désactivable.
- **Rafraîchissement** : point de rosée de la maison (moyenne des sondes) affiché sur le schéma avec la marge par rapport au départ plancher, EER, et une déclinaison froid de l'onglet Optimisation (départ froid vs point de rosée, signature froid, EER selon la température extérieure).
- **Automatismes expliqués** (package Home Assistant fourni) : protection condensation avec arrêt d'1 h et reprise automatique, loi d'eau anticipée sur la prévision météo (désactivée par défaut). La carte affiche l'état et la raison de chaque action.
- **Mode expert (R290)** : étiquettes positionnées sur le cycle (aspiration, refoulement, liquide, après détente), saturation calculée depuis les pressions, surchauffe et sous-refroidissement.
- **Mini-carte** pour les tableaux de bord compacts.
- **Auto-détection** des entités ViCare, chaque entité peut être remplacée.
- **Français et anglais** selon la langue de Home Assistant.

## Installation

**HACS** : HACS → ⋮ → **Dépôts personnalisés** → `https://github.com/Flost42600/vitocal-card`, catégorie **Tableau de bord** → **Vitocal Card** → Télécharger, puis recharger le navigateur.

**Manuelle** : copier `vitocal-card.js` dans `/config/www/`, ajouter la ressource `/local/vitocal-card.js` (Module JavaScript), recharger.

```yaml
type: custom:vitocal-card
title: Vitocal
```

```yaml
type: custom:vitocal-mini-card
title: Vitocal
navigation_path: /lovelace/pac   # optionnel
```

## Onglet Optimisation

La carte lit les **statistiques long terme** de Home Assistant (recorder), sur 14, 30 ou 90 jours.

### Suggestion de loi d'eau

La courbe est reconstruite avec la formule Viessmann :
`départ = consigne + décalage − pente × Δ × (1,4347 + 0,021 Δ + 247,9·10⁻⁶ Δ²)`, avec `Δ = ext − consigne`.

Depuis le dernier changement de courbe, la carte analyse :

| Signal | Interprétation |
|---|---|
| Écart pièce / consigne selon la température extérieure | Trop chaud par tous les temps → baisser le **décalage**. Trop chaud seulement par froid → baisser la **pente**. Trop frais par froid → monter la pente. |
| Temps de marche du compresseur par grand froid | Marche quasi continue avec une pièce sous la consigne → courbe trop basse. |
| Démarrages par jour et durée des cycles par temps doux | Cycles courts avec une pièce trop chaude → départ trop chaud, baisser le décalage. |

Un seul paramètre change à la fois (pente ±1 pas, décalage ±2 K maximum), avec le gain estimé (≈ 2,5 % de COP par degré de départ en moins) et un niveau de confiance. Après un changement, la carte **attend 4 jours** (inertie du plancher). **Appliquer** demande confirmation puis appelle `number.set_value`. Ce sont des règles de bon sens, pas une garantie : surveille ton confort après chaque réglage.

### Autres graphiques

- **Consommation et température extérieure** : électricité chauffage + ECS par jour (barres empilées) avec la température extérieure moyenne du jour alignée en dessous.
- **Signature énergétique** : kWh de chauffage par jour selon la température extérieure moyenne, droite de tendance, kWh par °C, température d'arrêt du chauffage.
- **COP selon la température extérieure** : COP journalier (chaleur / électricité).
- **Chaleur produite par jour selon la température extérieure** : kWh de chaleur de chaque jour (chauffage + ECS) selon la température extérieure moyenne du jour. Chaque heure, la carte prend le plus grand de `thermal_power` et de débit × 1,163 × (départ − retour), pour ne pas sous-estimer avec un capteur qui renvoie 0 sous condition. La tendance (calculée sur le chauffage, plus l'ECS moyenne) est prolongée jusqu'à la température de base (`base_temp`, −10 °C par défaut) : kWh/jour et kW en continu nécessaires par grand froid ; avec `heat_pump_power`, comparaison avec la PAC. En froid : kWh de froid par jour.
- **Démarrages et cycles** : démarrages par jour, durée moyenne d'un cycle, alerte cycles courts (< 20 min).
- **PAC et solaire** : profil horaire PAC vs production PV, part de la PAC pendant la production, créneau conseillé pour l'ECS.
- **Bilan mensuel** : chauffage / ECS / froid en kWh, coût au prix actuel, kWh par DJU (base 17 °C).

### Capteurs sans statistiques

Si un capteur n'a pas de statistiques long terme (sonde d'ambiance template, puissance onduleur sans `state_class`), la carte utilise l'historique brut du recorder (10 jours par défaut) et l'indique. Pour garder tout l'historique :

```yaml
homeassistant:
  customize:
    sensor.sonde_de_temperature_chauffage:
      state_class: measurement
    sensor.e3_vitocal_16_inverter_power:
      state_class: measurement
```

Si une automatisation pilote ta courbe de chauffe, indique son `input_boolean` dans `curve_automation` : tant qu'il est activé, la suggestion est en pause et le bouton Appliquer est masqué.

## Rafraîchissement et point de rosée

![Rafraîchissement et automatismes](images/automations.png)

En mode froid, la carte affiche le **point de rosée de la maison** à côté du plancher et dans l'en-tête, avec la **marge** départ − rosée :

| Marge | État |
|---|---|
| ≥ seuil + 1 K | OK (vert) |
| seuil à seuil + 1 K | limite (jaune) |
| 0 à seuil | faible (orange) |
| < 0 | condensation (rouge) |

Le seuil vaut `dew_margin` (2 K par défaut). Le point de rosée vient de `dew_point` (capteur du package, ou ton entité existante) ; à défaut la carte le calcule elle-même (formule de Magnus) pour chaque sonde de `dew_rooms` et fait la moyenne (`dew_method: max` pour la pièce la plus humide). Le survol du badge donne le détail par pièce. La tuile COP devient **EER**.

Dans l'onglet Optimisation, le sélecteur **Chauffage / Rafraîchissement** propose en froid :

- **Départ froid et point de rosée** : heures de rafraîchissement, départ, point de rosée maison et rosée + marge ; les heures sous la marge sont signalées. Suggestion sur le départ froid (remonter si la marge est faible, le baisser si la maison reste trop chaude avec de la marge). La carte ne modifie pas le départ froid.
- **Consommation froid et température extérieure**, **signature froid** (kWh par °C en plus, température de début de rafraîchissement), **EER selon la température extérieure**, démarrages et cycles, PAC et solaire, bilan mensuel.
- Période **Été** (1er mai – 30 septembre) : hors saison, la vue froid montre le dernier été.

![Optimisation, rafraîchissement](images/optimization-cooling.png)

## Automatismes (package Home Assistant)

Le dossier [`ha/`](ha/) contient un package documenté à copier dans ta configuration : [mode d'emploi détaillé](ha/README.md).

| Automatisme | Ce qu'il fait |
|---|---|
| **Point de rosée maison** | `sensor.pac_point_de_rosee_maison` : moyenne (ou maximum) des sondes température + humidité, `sensor.pac_marge_rosee` : départ − rosée |
| **Protection condensation** | marge sous 2 K pendant 3 min en rafraîchissement → PAC en Arrêt 60 min, puis reprise du mode mémorisé ; compteur du jour, notification au 3e arrêt |
| **Loi d'eau anticipée** | **désactivée par défaut**. Si la prévision à 2 h annonce une baisse d'au moins 2 °C, ajoute 1 à 2 K au décalage de la courbe pour charger le plancher avant le froid, puis le retire |

Chaque action écrit sa raison en clair (`input_text.pac_*_etat`, Journal) et la carte l'affiche dans le panneau **Automatismes**, avec un bouton Activer/Désactiver. Tous les seuils se règlent dans **Paramètres → Entrées** (« PAC · … »). Désactive tes anciennes automatisations de condensation et de loi d'eau pour éviter les conflits.

## Eau chaude sanitaire

Sous les tuiles, le panneau **Eau chaude sanitaire** affiche :

- **les douches disponibles** maintenant (pictogrammes), les litres d'eau mitigée à 40 °C et le nombre de douches avant la prochaine relance (consigne − hystérésis d'enclenchement) ;
- **la durée moyenne d'une charge complète** (de la relance à la consigne), mesurée sur l'historique de la sonde du ballon, et pendant une charge **l'heure où le ballon sera à température** ;
- le conseil le plus important, avec un lien vers l'onglet Optimisation.

L'onglet **Optimisation** ajoute un panneau ECS : charges par jour et durée moyenne, litres puisés et douches par jour, pertes du ballon à l'arrêt, **profil horaire des puisages** et des débuts de charge, courbe du ballon sur 3 jours avec charges et puisages, et des **conseils** :

| Conseil | Quand |
|---|---|
| Eau trop froide certains jours | un puisage a fait descendre le ballon sous la température de douche |
| Préchauffer avant les douches | la plupart des charges démarrent juste après le pic de douches : créneau de charge proposé pour finir avant le pic |
| Chauffer l'eau en journée | beaucoup de charges la nuit : créneau solaire (si `pv_power`) ou d'après-midi proposé |
| Consigne plus basse possible | la plus grosse journée tient largement dans le ballon à consigne − 5 K |
| Beaucoup de petites charges | plus de 2,5 charges par jour pour une faible montée : hystérésis plus grande |
| Pertes du ballon élevées | plus de 0,45 K/h à l'arrêt |
| Montée en température périodique | le ballon n'a pas dépassé 55 °C sur la période |

Les douches et les puisages sont **estimés** à partir de la seule sonde du ballon : eau mitigée disponible ≈ rendement × volume × (T − eau froide) / (40 − eau froide). Les conseils sont des règles simples, pas une garantie.

```yaml
dhw_showers: true          # panneau ECS (false le masque, ainsi que le panneau Optimisation)
dhw_advisor: true          # conseils (false les masque)
tank_volume: 190           # L
cold_water_temp: 12        # °C
shower_temp: 40            # °C, eau mitigée
shower_liters: 50          # L par douche
dhw_efficiency: 0.8        # part utilisable du ballon (stratification)
dhw_hysteresis: 10         # K, si l'entité ViCare d'hystérésis n'est pas activée
dhw_history_days: 14       # jours d'historique analysés
```

Pour lire l'hystérésis réelle, active l'entité ViCare **Hystérésis d'enclenchement ECS** (`dhw_hysteresis_switch_on`).

## Mode expert (R290)

Bouton **Expert** dans l'en-tête. Saturation calculée avec la courbe du propane (CoolProp, −40 à 80 °C, écart < 0,05 K). Sans BP, la température liquide évaporateur sert d'évaporation et la BP est estimée (≈). Surchauffe : < 2 K faible, 2–10 K normale, > 10 K élevée. Les étiquettes changent de côté en cycle inversé et restent visibles en largeur réduite (vue Sections, téléphone) avec l'essentiel. Sans capteur HP ni sous-refroidissement, la température liquide condenseur donne une borne basse de la haute pression, affichée `HP ≥ x bar`.

## Configuration

```yaml
type: custom:vitocal-card
title: Vitocal
language: fr               # optionnel : fr ou en
dhw_threshold: 40          # °C : seuil de départ pour détecter la production ECS
max_power: 4500            # W : puissance max onduleur
show_header: true
show_stats: true
show_optimization: true
optimization_days: 30      # 14, 30 ou 90
hdd_base: 17               # °C : base des DJU
base_temp: -10             # °C : température extérieure de base de ta commune (graphique puissance)
heat_pump_power: 6         # kW : puissance de ta PAC, optionnel (ligne de comparaison)
curve_automation: input_boolean.loi_d_eau_ia   # optionnel : met la suggestion en pause
optimization_season: auto  # heat, cool ou auto (selon le mode et la saison)
dew_margin: 2              # K : marge de sécurité départ − point de rosée
dew_method: avg            # avg (moyenne des pièces) ou max (pièce la plus humide)
dew_rooms:                 # optionnel : sondes pour le calcul dans la carte (false = désactivé)
  - { name: Chambre, temperature: sensor.chambre_temperature, humidity: sensor.chambre_humidite }
show_automations: true     # panneau Automatismes (si le package est installé)
expert_mode: false
show_expert_toggle: true
refrigerant: R290
pressure_type: absolute    # ou relative
device_id: abc123          # optionnel
entities:                  # optionnel : remplacer une entité (null = masquer)
  room_temp: sensor.sonde_de_temperature_chauffage
  pv_power: sensor.inverter_puissance_active
  price: sensor.prix_electricite
  dew_point: sensor.pac_point_de_rosee_maison
```

Les clés d'entités disponibles sont listées dans le [README anglais](README.md#entity-keys).

### Entités ViCare à activer

Dans **Paramètres → Appareils et services → ViCare → ta PAC → Entités**, afficher les entités désactivées et activer : modulation du compresseur, températures et pressions d'entrée/sortie du compresseur, température liquide condenseur, température liquide évaporateur, surchauffe évaporateur, rotation de la pompe du circuit primaire.

## Détection ECS

ViCare n'expose pas la vanne 3 voies : la carte considère que la PAC chauffe le ballon quand le départ dépasse `dhw_threshold` (hystérésis 3 K) ou que la charge unique est active. Pour une détection plus fine, crée un `binary_sensor` template et passe-le en `dhw_active` (exemple dans le [README anglais](README.md#dhw-detection)).

## Licence

[MIT](LICENSE)
