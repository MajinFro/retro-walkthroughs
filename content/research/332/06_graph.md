# Knowledge graph — game 332

Nodes: 51 · Edges: 51

## Progression flow

```mermaid
flowchart TD
  The_Beach["The Beach"]
  Beach_Stage1["Beach Stage1"]
  Beach_Stage2["Beach Stage2"]
  The_Cliffs["The Cliffs"]
  Cliff_Stage1["Cliff Stage1"]
  Cliff_Stage2["Cliff Stage2"]
  The_Mountain_Tunnels["The Mountain Tunnels"]
  Tunnels_Stage_1["Tunnels Stage 1"]
  Skreech{{"⚔ Skreech (Tunnels Stage 1 boss)"}}
  Tunnels_Stage_2["Tunnels Stage 2"]
  Firebug{{"⚔ Firebug (Tunnels Stage 2 boss)"}}
  The_River_Rapids["The River Rapids"]
  The_Forest["The Forest"]
  Quicksilver{{"⚔ Quicksilver"}}
  The_Toxic_Waste_Pool["The Toxic Waste Pool"]
  The_Factory["The Factory"]
  Factory_Stage_1["Factory Stage 1"]
  Factory_Stage_2["Factory Stage 2"]
  Jacques_LeSheets{{"⚔ Jacques LeSheets"}}
  Boulder_Men{{"⚔ Boulder Men"}}
  Factory_Boss_Rush{{"⚔ Factory Boss Rush"}}
  Ektor{{"⚔ Ektor"}}
  Beach_Stage1 --> Beach_Stage2
  Beach_Stage2 --> The_Cliffs
  Cliff_Stage1 --> Cliff_Stage2
  Cliff_Stage2 --> The_Mountain_Tunnels
  Skreech --> Tunnels_Stage_2
  Firebug --> The_River_Rapids
  The_River_Rapids --> The_Forest
  Quicksilver --> The_Toxic_Waste_Pool
  The_Toxic_Waste_Pool --> The_Factory
  Factory_Stage_1 --> Factory_Stage_2
  Factory_Boss_Rush --> Jacques_LeSheets
  Jacques_LeSheets -->|"flying ship"| Ektor
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Skreech,Firebug,Quicksilver,Jacques_LeSheets,Boulder_Men,Factory_Boss_Rush,Ektor boss;
```

## Achievement dependencies

```mermaid
flowchart LR
  Beach_Stage1["Beach Stage1"]
  Ach_648484(["🏆 Secrets in the Sand"])
  Beach_Stage2["Beach Stage2"]
  Ach_648485(["🏆 Bursting With Secrets"])
  Ach_782(["🏆 Explosive Beach"])
  Ach_648500(["🏆 Flying over the Beach"])
  Cliff_Stage1["Cliff Stage1"]
  Ach_648486(["🏆 Cliffside Cavern Coffers"])
  Cliff_Stage2["Cliff Stage2"]
  Ach_648487(["🏆 Cliffhanging for Secrets"])
  Ach_783(["🏆 Cliffside Crawling"])
  Tunnels_Stage_1["Tunnels Stage 1"]
  Ach_648489(["🏆 Dangerous Delves"])
  Skreech{{"⚔ Skreech (Tunnels Stage 1 boss)"}}
  Ach_648490(["🏆 A Shuriken Saved is a Shuriken Earned"])
  Tunnels_Stage_2["Tunnels Stage 2"]
  Ach_648491(["🏆 Tunneling for Treasure"])
  Firebug{{"⚔ Firebug (Tunnels Stage 2 boss)"}}
  Ach_648492(["🏆 Kamikaze Clobbering"])
  Ach_784(["🏆 Tunnel Tantrum"])
  The_River_Rapids["The River Rapids"]
  Ach_648493(["🏆 Squirrels and Toads Both Ride with Style"])
  Ach_785(["🏆 Roaring Rapids"])
  The_Forest["The Forest"]
  Ach_648501(["🏆 Flying Through Trees"])
  Quicksilver{{"⚔ Quicksilver"}}
  Ach_648494(["🏆 The Quick and the Dead"])
  Ach_786(["🏆 Forest of Fangs"])
  The_Toxic_Waste_Pool["The Toxic Waste Pool"]
  Ach_648495(["🏆 Some Things Aren't Worth Dying For"])
  Ach_787(["🏆 Polution Purgatory"])
  Jacques_LeSheets{{"⚔ Jacques LeSheets"}}
  Ach_648498(["🏆 Blind Rage"])
  Ach_648504(["🏆 I Got Hungry"])
  Ach_648505(["🏆 Gotta Have It All"])
  Boulder_Men{{"⚔ Boulder Men"}}
  Ach_648488(["🏆 Hardly Hardened"])
  Factory_Boss_Rush{{"⚔ Factory Boss Rush"}}
  Ach_648496(["🏆 Obligatory Boss Rush Stomp"])
  Ach_648497(["🏆 Boss Rush Stomp Bug"])
  Ektor{{"⚔ Ektor"}}
  Ach_648499(["🏆 No Time to Clown Around"])
  Ach_788(["🏆 Amy in His Arms"])
  Ach_648503(["🏆 Doing It with Style"])
  Ach_648502(["🏆 I'd Like to Buy One Extra Kamikaze Squirrel, Please"])
  Beach_Stage1 -->|unlocks| Ach_648484
  Beach_Stage2 -->|unlocks| Ach_648485
  Beach_Stage2 -->|unlocks| Ach_782
  Beach_Stage2 -->|unlocks| Ach_648500
  Cliff_Stage1 -->|unlocks| Ach_648486
  Cliff_Stage2 -->|unlocks| Ach_648487
  Cliff_Stage2 -->|unlocks| Ach_783
  Tunnels_Stage_1 -->|unlocks| Ach_648489
  Skreech -->|unlocks| Ach_648490
  Tunnels_Stage_2 -->|unlocks| Ach_648491
  Firebug -->|unlocks| Ach_648492
  Firebug -->|unlocks| Ach_784
  The_River_Rapids -->|unlocks| Ach_648493
  The_River_Rapids -->|unlocks| Ach_785
  The_Forest -->|unlocks| Ach_648501
  Quicksilver -->|unlocks| Ach_648494
  Quicksilver -->|unlocks| Ach_786
  The_Toxic_Waste_Pool -->|unlocks| Ach_648495
  The_Toxic_Waste_Pool -->|unlocks| Ach_787
  Jacques_LeSheets -->|unlocks| Ach_648498
  Beach_Stage1 -->|unlocks| Ach_648504
  Beach_Stage1 -->|unlocks| Ach_648505
  Boulder_Men -->|unlocks| Ach_648488
  Factory_Boss_Rush -->|unlocks| Ach_648496
  Factory_Boss_Rush -->|unlocks| Ach_648497
  Ektor -->|unlocks| Ach_648499
  Ektor -->|unlocks| Ach_788
  Ektor -->|unlocks| Ach_648503
  Beach_Stage1 -->|unlocks| Ach_648502
```

## Chapter 1: The Beach

```mermaid
flowchart TD
  The_Beach["The Beach"]
  Beach_Stage1["Beach Stage1"]
  Beach_Stage2["Beach Stage2"]
  Skreech{{"⚔ Skreech (Tunnels Stage 1 boss)"}}
  Firebug{{"⚔ Firebug (Tunnels Stage 2 boss)"}}
  Quicksilver{{"⚔ Quicksilver"}}
  Jacques_LeSheets{{"⚔ Jacques LeSheets"}}
  Boulder_Men{{"⚔ Boulder Men"}}
  Factory_Boss_Rush{{"⚔ Factory Boss Rush"}}
  Ektor{{"⚔ Ektor"}}
  Beach_Stage1 --> Beach_Stage2
  Factory_Boss_Rush --> Jacques_LeSheets
  Jacques_LeSheets -->|"flying ship"| Ektor
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Skreech,Firebug,Quicksilver,Jacques_LeSheets,Boulder_Men,Factory_Boss_Rush,Ektor boss;
```

## Chapter 2: The Cliffs

```mermaid
flowchart TD
  The_Cliffs["The Cliffs"]
  Cliff_Stage1["Cliff Stage1"]
  Cliff_Stage2["Cliff Stage2"]
  Skreech{{"⚔ Skreech (Tunnels Stage 1 boss)"}}
  Firebug{{"⚔ Firebug (Tunnels Stage 2 boss)"}}
  Quicksilver{{"⚔ Quicksilver"}}
  Jacques_LeSheets{{"⚔ Jacques LeSheets"}}
  Boulder_Men{{"⚔ Boulder Men"}}
  Factory_Boss_Rush{{"⚔ Factory Boss Rush"}}
  Ektor{{"⚔ Ektor"}}
  Cliff_Stage1 --> Cliff_Stage2
  Factory_Boss_Rush --> Jacques_LeSheets
  Jacques_LeSheets -->|"flying ship"| Ektor
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Skreech,Firebug,Quicksilver,Jacques_LeSheets,Boulder_Men,Factory_Boss_Rush,Ektor boss;
```

## Chapter 3: The Mountain Tunnels

```mermaid
flowchart TD
  The_Mountain_Tunnels["The Mountain Tunnels"]
  Tunnels_Stage_1["Tunnels Stage 1"]
  Skreech{{"⚔ Skreech (Tunnels Stage 1 boss)"}}
  Tunnels_Stage_2["Tunnels Stage 2"]
  Firebug{{"⚔ Firebug (Tunnels Stage 2 boss)"}}
  Quicksilver{{"⚔ Quicksilver"}}
  Jacques_LeSheets{{"⚔ Jacques LeSheets"}}
  Factory_Boss_Rush{{"⚔ Factory Boss Rush"}}
  Ektor{{"⚔ Ektor"}}
  Skreech --> Tunnels_Stage_2
  Factory_Boss_Rush --> Jacques_LeSheets
  Jacques_LeSheets -->|"flying ship"| Ektor
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Skreech,Firebug,Quicksilver,Jacques_LeSheets,Factory_Boss_Rush,Ektor boss;
```

## Chapter 4: Jetski on the River

```mermaid
flowchart TD
  The_River_Rapids["The River Rapids"]
  Quicksilver{{"⚔ Quicksilver"}}
  Jacques_LeSheets{{"⚔ Jacques LeSheets"}}
  Factory_Boss_Rush{{"⚔ Factory Boss Rush"}}
  Ektor{{"⚔ Ektor"}}
  Factory_Boss_Rush --> Jacques_LeSheets
  Jacques_LeSheets -->|"flying ship"| Ektor
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Quicksilver,Jacques_LeSheets,Factory_Boss_Rush,Ektor boss;
```

## Chapter 5: The Forest

```mermaid
flowchart TD
  The_Forest["The Forest"]
  Quicksilver{{"⚔ Quicksilver"}}
  Jacques_LeSheets{{"⚔ Jacques LeSheets"}}
  Factory_Boss_Rush{{"⚔ Factory Boss Rush"}}
  Ektor{{"⚔ Ektor"}}
  Factory_Boss_Rush --> Jacques_LeSheets
  Jacques_LeSheets -->|"flying ship"| Ektor
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Quicksilver,Jacques_LeSheets,Factory_Boss_Rush,Ektor boss;
```

## Chapter 6: Speedboat Run

```mermaid
flowchart TD
  The_Toxic_Waste_Pool["The Toxic Waste Pool"]
  Jacques_LeSheets{{"⚔ Jacques LeSheets"}}
  Factory_Boss_Rush{{"⚔ Factory Boss Rush"}}
  Ektor{{"⚔ Ektor"}}
  Factory_Boss_Rush --> Jacques_LeSheets
  Jacques_LeSheets -->|"flying ship"| Ektor
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Jacques_LeSheets,Factory_Boss_Rush,Ektor boss;
```

## Chapter 7: The Factory

```mermaid
flowchart TD
  The_Factory["The Factory"]
  Factory_Stage_1["Factory Stage 1"]
  Factory_Stage_2["Factory Stage 2"]
  Jacques_LeSheets{{"⚔ Jacques LeSheets"}}
  Factory_Boss_Rush{{"⚔ Factory Boss Rush"}}
  Ektor{{"⚔ Ektor"}}
  Factory_Stage_1 --> Factory_Stage_2
  Factory_Boss_Rush --> Jacques_LeSheets
  Jacques_LeSheets -->|"flying ship"| Ektor
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Jacques_LeSheets,Factory_Boss_Rush,Ektor boss;
```

## Chapter 8: Stage Select Time Trials

```mermaid
flowchart TD
  Beach_Stage1["Beach Stage1"]
  Beach_Stage2["Beach Stage2"]
  Skreech{{"⚔ Skreech (Tunnels Stage 1 boss)"}}
  Firebug{{"⚔ Firebug (Tunnels Stage 2 boss)"}}
  The_Forest["The Forest"]
  Quicksilver{{"⚔ Quicksilver"}}
  Jacques_LeSheets{{"⚔ Jacques LeSheets"}}
  Boulder_Men{{"⚔ Boulder Men"}}
  Factory_Boss_Rush{{"⚔ Factory Boss Rush"}}
  Ektor{{"⚔ Ektor"}}
  Beach_Stage1 --> Beach_Stage2
  Factory_Boss_Rush --> Jacques_LeSheets
  Jacques_LeSheets -->|"flying ship"| Ektor
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Skreech,Firebug,Quicksilver,Jacques_LeSheets,Boulder_Men,Factory_Boss_Rush,Ektor boss;
```
