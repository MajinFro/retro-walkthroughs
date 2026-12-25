# Knowledge graph — game 4415

Nodes: 36 · Edges: 37

## Progression flow

```mermaid
flowchart TD
  Classic_Mode["Classic Mode"]
  Arcade_Mode["Arcade Mode"]
  Australia["Australia"]
  South_America["South America"]
  Africa["Africa"]
  North_America["North America"]
  Europe["Europe"]
  Asia["Asia"]
  World_Conquest>"⛔ World Conquest (all 42 territories)"]
  Classic_Mode -->|"Main Menu: Battle Classic/Arcade"| Arcade_Mode
  South_America --> Africa
  South_America --> North_America
  Africa --> Europe
  North_America -->|"Alaska to Kamchatka"| Asia
  Australia --> Asia
  Europe --> Asia
  Asia -->|"all 42 territories"| World_Conquest
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class World_Conquest ponr;
```

## Achievement dependencies

```mermaid
flowchart LR
  Australia["Australia"]
  Ach_663724(["🏆 Down Under Control"])
  South_America["South America"]
  Ach_663725(["🏆 Southern Hospitality"])
  Africa["Africa"]
  Ach_663726(["🏆 Cape to Cairo"])
  North_America["North America"]
  Ach_663727(["🏆 Manifest Destiny"])
  Europe["Europe"]
  Ach_663728(["🏆 Continental System"])
  Asia["Asia"]
  Ach_663729(["🏆 Land War in Asia"])
  World_Conquest>"⛔ World Conquest (all 42 territories)"]
  Ach_663730(["🏆 World Conqueror"])
  Ach_663731(["🏆 Expert Opinion"])
  Ach_663732(["🏆 Five-Front War"])
  Turn_Sequence["Turn: New Armies, Attack, Fortify"]
  Ach_663733(["🏆 Rapid Advance"])
  Ach_663734(["🏆 Forced March"])
  Ach_663735(["🏆 One Less General"])
  Ach_663736(["🏆 Two Down"])
  RISK_Cards[/"RISK Cards"/]
  Ach_663737(["🏆 Spoils of War"])
  Ach_663738(["🏆 Breaking Through"])
  Ach_663739(["🏆 Fresh Recruits"])
  Ach_663740(["🏆 Grand Army"])
  Ach_663741(["🏆 Local Conscription"])
  Ach_663742(["🏆 War Bonds"])
  Card_Free_Game["Second game: no card trades"]
  Ach_663743(["🏆 Not in the Cards"])
  Arcade_Mode["Arcade Mode"]
  Ach_663744(["🏆 Hands-On General"])
  Ach_663745(["🏆 Against the Odds"])
  Ach_663746(["🏆 Hold the Line"])
  Australia -->|unlocks| Ach_663724
  South_America -->|unlocks| Ach_663725
  Africa -->|unlocks| Ach_663726
  North_America -->|unlocks| Ach_663727
  Europe -->|unlocks| Ach_663728
  Asia -->|unlocks| Ach_663729
  World_Conquest -->|unlocks| Ach_663730
  World_Conquest -->|unlocks| Ach_663731
  World_Conquest -->|unlocks| Ach_663732
  Turn_Sequence -->|unlocks| Ach_663733
  Turn_Sequence -->|unlocks| Ach_663734
  Turn_Sequence -->|unlocks| Ach_663735
  Turn_Sequence -->|unlocks| Ach_663736
  RISK_Cards -->|unlocks| Ach_663737
  Turn_Sequence -->|unlocks| Ach_663738
  RISK_Cards -->|unlocks| Ach_663739
  RISK_Cards -->|unlocks| Ach_663740
  RISK_Cards -->|unlocks| Ach_663741
  RISK_Cards -->|unlocks| Ach_663742
  Card_Free_Game -->|unlocks| Ach_663743
  Arcade_Mode -->|unlocks| Ach_663744
  Arcade_Mode -->|unlocks| Ach_663745
  Arcade_Mode -->|unlocks| Ach_663746
```

## Chapter 1: Setup, the Rules of a Turn, and the First Continents

```mermaid
flowchart TD
  Classic_Mode["Classic Mode"]
  Australia["Australia"]
  South_America["South America"]
  World_Conquest>"⛔ World Conquest (all 42 territories)"]
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class World_Conquest ponr;
```

## Chapter 2: Arcade Battles

```mermaid
flowchart TD
  Arcade_Mode["Arcade Mode"]
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
```

## Chapter 3: Middle Game: Africa, North America, Europe and the First Eliminations

```mermaid
flowchart TD
  Africa["Africa"]
  North_America["North America"]
  Europe["Europe"]
  World_Conquest>"⛔ World Conquest (all 42 territories)"]
  Africa --> Europe
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class World_Conquest ponr;
```

## Chapter 4: Endgame: Asia and World Conquest

```mermaid
flowchart TD
  Asia["Asia"]
  World_Conquest>"⛔ World Conquest (all 42 territories)"]
  Asia -->|"all 42 territories"| World_Conquest
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class World_Conquest ponr;
```
