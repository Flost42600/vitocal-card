# Vitocal Card

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz/)
![Version](https://img.shields.io/badge/version-1.3.0-orange)

Carte Lovelace animée pour pompe à chaleur **Viessmann Vitocal** via l'intégration officielle **ViCare** de Home Assistant.

![Chauffage plancher](images/heating.png)

| Production ECS | Rafraîchissement |
|---|---|
| ![ECS](images/dhw.png) | ![Froid](images/cooling.png) |
| **Dégivrage** | **Téléphone** |
| ![Dégivrage](images/defrost.png) | <img src="images/mobile.png" width="260"> |

## Installation via HACS

1. HACS → ⋮ → **Dépôts personnalisés** → URL `https://github.com/Flost42600/vitocal-card`, catégorie **Tableau de bord** (Dashboard).
2. Rechercher **Vitocal Card** → Télécharger.
3. Recharger le navigateur, puis ajouter la carte :

```yaml
type: custom:vitocal-card
title: Vitocal
```

ou la version compacte : `type: custom:vitocal-mini-card`

## Installation manuelle

1. Copier `vitocal-card.js` dans `/config/www/`.
2. **Paramètres → Tableaux de bord → ⋮ → Ressources → Ajouter la ressource**
   - URL : `/local/vitocal-card.js`
   - Type : **Module JavaScript**
3. Recharger le navigateur (Ctrl+F5, ou vider le cache de l'app mobile).
4. Ajouter une carte **Manuel** :

```yaml
type: custom:vitocal-card
title: Vitocal 16
```

Dans une vue **Sections**, la carte prend toute la largeur. Sur téléphone, elle passe en mode compact (textes agrandis, étiquettes secondaires masquées).

### Mini-carte

![Mini-carte](images/mini.png)

```yaml
type: custom:vitocal-mini-card
title: Vitocal 16
navigation_path: /lovelace/pac   # optionnel : le clic sur le schéma ouvre cette vue
```

Petit schéma animé (ventilateur, flux vers le ballon ou le plancher, ondes de chaleur ou de froid, givre en dégivrage), le mode en cours et 5 valeurs : extérieur, départ, ballon, puissance électrique, COP (affiché quand le compresseur tourne). Elle accepte les mêmes options `entities:`, `dhw_threshold` et `max_power` que la grande carte. Dans une vue Sections, elle occupe une demi-largeur sur 2 rangées. Sur téléphone, elle passe en mode compact (textes agrandis, étiquettes secondaires masquées).

## Animations par mode

| Mode | Déclencheur | Rendu |
|---|---|---|
| Chauffage plancher | phase `heating` + départ < seuil ECS | Fluide frigorigène animé, ventilateur, eau orange vers le plancher, ondes de chaleur |
| Production ECS | départ ≥ `dhw_threshold`, charge unique, ou `dhw_active` | Vanne 3 voies vers le ballon, serpentin rouge, bulles, halo du ballon |
| Rafraîchissement | phase `cooling` / `hvac_action: cooling` / mode ViCare `cooling` | Cycle inversé, flèches d'air vers l'extérieur, eau cyan, flocons sur le plancher |
| Dégivrage | phase `defrost`, `passive_defrost`, `preparing_defrost` | Givre sur l'unité, cycle inversé, ventilateur arrêté (actif) ou lent (passif) |
| Préparation / circulation | pompe active sans compresseur | Eau gris-bleu, frigorigène au repos |
| Veille | rien ne tourne | Tout statique |

La vitesse du ventilateur suit la modulation du compresseur (ou puissance / `max_power`). La vitesse du flux d'eau suit le débit volumique.

Chaque élément est cliquable et ouvre la fenêtre de l'entité dans HA.

## Mode expert (circuit frigorifique · R290)

Le bouton **Expert** dans l'en-tête de la grande carte affiche le circuit frigorifique. Le choix est mémorisé dans le navigateur.

![Mode expert](images/expert.png)

### Étiquettes positionnées sur le cycle

| Point | Contenu |
|---|---|
| **Aspiration** (évaporateur → compresseur) | BP, température d'évaporation saturée, température d'aspiration, surchauffe (SH) |
| **Refoulement** (compresseur → condenseur) | HP, température de condensation saturée, température de refoulement, surchauffe au refoulement (DSH) |
| **Liquide** (condenseur → détendeur) | Température liquide condenseur, sous-refroidissement (SR) |
| **Après détente** (détendeur → évaporateur) | Température liquide évaporateur, écart avec l'air extérieur (ou le retour d'eau en froid) |

En rafraîchissement et en dégivrage, le cycle est inversé : les étiquettes changent de côté pour rester au bon endroit.

### Relation pression / température R290

Courbe de saturation du propane (CoolProp, −40 à 80 °C, interpolation en ln P, écart < 0,05 K) :

- **T. évaporation** = Tsat(BP), ou à défaut la température liquide évaporateur (mélange diphasique après détente). La BP est alors estimée (≈).
- **T. condensation** = Tsat(HP), ou à défaut liquide condenseur + sous-refroidissement ViCare.
- **Surchauffe** = T aspiration − T évaporation (le capteur ViCare est affiché, et la valeur calculée en complément).
- **Sous-refroidissement** = T condensation − T liquide condenseur.
- **Surchauffe refoulement** = T refoulement − T condensation.
- **Rapport de compression** = HP abs / BP abs.

Les valeurs estimées sont marquées « ≈ » et affichées en gris.

### Tuiles « Circuit frigorifique »

Surchauffe (diagnostic : < 2 K faible, 2–10 K normale, > 10 K élevée), sous-refroidissement, T. évaporation, T. condensation, surchauffe refoulement, écart condensation/évaporation avec rapport de compression. Les tuiles sans donnée sont masquées.

### Entités

| Clé | Entité par défaut |
|---|---|
| `liquid_temp` | `sensor.e3_vitocal_condenser_liquid_temperature` |
| `evaporator_liquid_temp` | `sensor.e3_vitocal_evaporator_liquid_temperature` |
| `overheat` | `sensor.e3_vitocal_evaporator_overheat_temperature` |
| `subcooling` | `sensor.e3_vitocal_condenser_subcooling_temperature` |
| `compressor_inlet_pressure` / `compressor_outlet_pressure` | auto-détection ViCare (BP / HP) |
| `compressor_inlet_temp` / `compressor_outlet_temp` | auto-détection ViCare (aspiration / refoulement) |

Options :

```yaml
expert_mode: true            # mode expert affiché par défaut
show_expert_toggle: true     # false = masque le bouton et impose expert_mode
refrigerant: R290            # fluide (table R290 intégrée)
pressure_type: absolute      # ou "relative" si les pressions ViCare sont en bar relatif
```

## Options

```yaml
type: custom:vitocal-card
title: Vitocal 16
dhw_threshold: 40      # °C : au-dessus, le départ est considéré comme une charge ECS
max_power: 4500        # W : puissance max onduleur, pour estimer la modulation
show_header: true
show_stats: true
expert_mode: false     # mode expert affiché par défaut
show_expert_toggle: true
refrigerant: R290
pressure_type: absolute # ou relative
device_id: abc123...   # optionnel : limite l'auto-détection à un appareil ViCare
entities:              # optionnel : remplacer n'importe quelle entité (null = masquer)
  room_temp: sensor.sonde_de_temperature_chauffage
  thermal_power: sensor.puissance_thermique_instantanee
  dhw_active: binary_sensor.pac_production_ecs
```

### Clés d'entités disponibles

`climate`, `water_heater`, `compressor`, `compressor_phase`, `circulation_pump`, `frost_protection`, `one_time_charge`, `dhw_charging`, `dhw_active`, `outside_temp`, `primary_supply`, `secondary_supply`, `supply_temp`, `return_temp`, `dhw_temp`, `dhw_target`, `dhw_mode`, `flow`, `pressure`, `power`, `thermal_power`, `cop`, `spf_total`, `spf_heating`, `spf_dhw`, `energy_today`, `energy_heating_today`, `energy_dhw_today`, `energy_cooling_today`, `compressor_hours`, `compressor_starts`, `heating_rod_hours`, `room_temp`, `condensation_protection`, `compressor_modulation`, `compressor_inlet_temp`, `compressor_outlet_temp`, `compressor_outlet_pressure`, `compressor_inlet_pressure`, `liquid_temp`, `evaporator_liquid_temp`, `overheat`, `subcooling`, `pump_rotation`.

Ordre de résolution : `entities:` dans la carte → ID par défaut (installation de référence, E3 Vitocal 16) → auto-détection ViCare via `translation_key`.

## Entités par défaut (installation de référence)

| Élément | Entité |
|---|---|
| Phase compresseur | `sensor.e3_vitocal_compressor_phase` |
| Compresseur / pompe | `binary_sensor.e3_vitocal_compresseur`, `binary_sensor.e3_vitocal_pompe_de_circulation` |
| Puissance électrique | `sensor.e3_vitocal_16_inverter_power` |
| Extérieur | `sensor.e3_vitocal_temperature_exterieure` |
| Primaire / secondaire | `sensor.e3_vitocal_temperature_d_alimentation_du_circuit_primaire`, `sensor.e3_vitocal_secondary_circuit_supply_temperature` |
| Départ / retour plancher | `sensor.e3_vitocal_supply_temperature`, `sensor.e3_vitocal_temperature_de_retour` |
| Ballon ECS | `sensor.e3_vitocal_dhw_storage_temperature`, `number.e3_vitocal_dhw_temperature`, `select.e3_vitocal_16_dhw_operating_mode` |
| Débit / pression | `sensor.e3_vitocal_volumetric_flow`, `sensor.e3_vitocal_supply_pressure` |
| Pièce / programme | `climate.e3_vitocal_chauffage`, `sensor.sonde_de_temperature_chauffage` |
| Thermique / COP | `sensor.puissance_thermique_instantanee`, `sensor.cop` (sinon calcul débit × 1,163 × ΔT) |
| SCOP, énergie, heures | `sensor.e3_vitocal_seasonal_performance_factor*`, `*_consumption_today`, `*_compressor_hours/starts` |
| Badge anti-condensation | `input_boolean.protection_condensation_plancher` (affiché en mode froid) |

## Pour un rendu identique aux captures (recommandé)

Dans **Paramètres → Appareils et services → ViCare → (ta PAC) → Entités**, afficher les entités désactivées et activer :

- **Modulation du compresseur** : % sous le compresseur, vitesse réelle du ventilateur
- **Température d'entrée du compresseur** et **Température de sortie du compresseur**
- **Pression de sortie du compresseur** (haute pression, bar)
- **Température du liquide du condenseur** : sous le détendeur
- **Rotation de la pompe du circuit primaire**

La carte les détecte automatiquement (aucune config à ajouter). Si la Vitocal ne les fournit pas via l'API, elles restent « indisponibles » et les étiquettes sont simplement masquées.

## Détection ECS plus fine (optionnel)

ViCare n'expose pas la vanne 3 voies. Par défaut, la carte utilise le seuil de température de départ (avec 3 K d'hystérésis). Pour une détection plus fine :

```yaml
# configuration.yaml
template:
  - binary_sensor:
      - name: "PAC production ECS"
        unique_id: pac_production_ecs
        state: >
          {{ is_state('binary_sensor.e3_vitocal_compresseur', 'on')
             and states('sensor.e3_vitocal_supply_temperature') | float(0) >
                 states('sensor.e3_vitocal_dhw_storage_temperature') | float(0) - 2 }}
```

puis dans la carte : `entities: { dhw_active: binary_sensor.pac_production_ecs }`.

## Remarques

- L'API ViCare est interrogée environ toutes les 60 s : les animations changent d'état à ce rythme.
- `thermal_power` : la carte la traite comme des kW (unité `W` convertie automatiquement). Si elle reste à 0 pendant que le compresseur tourne, la carte calcule la puissance à partir du débit et du ΔT (affichée avec « ≈ »).

Sur une autre installation, les entités ViCare standard sont détectées automatiquement. Les capteurs perso (`room_temp`, `thermal_power`, `cop`, `condensation_protection`) se renseignent via `entities:`.

## Licence

MIT
