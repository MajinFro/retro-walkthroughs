# Knowledge graph — game 980

Nodes: 88 · Edges: 90

## Progression flow

```mermaid
flowchart TD
  Camelot["Camelot Castle"]
  Forest_Camelot["Forest near Camelot and Castle Tintagel"]
  Lady_Lake["Lady of the Lake"]
  Wall_Flames["Wall of Flames"]
  Shield_Heights["Shield Heights"]
  Castle_Tintagel["Castle Tintagel"]
  Welton["Welton Village"]
  Blacksmith["Blacksmith"]
  Cliffs_Ocean["Cliffs by the Ocean"]
  Gruesome_Keep["Gruesome Keep"]
  Blinders_Way["Blinder's Way"]
  Castle_Sanguine["Castle Sanguine"]
  Swamp["Swamp of Zagar"]
  Mountains_W_Swamp["Mountains west of the Swamp of Zagar"]
  Castle_Stone["Castle Stone"]
  Northern_Forest["Northern Forest"]
  Castle_Vilor["Castle Vilor"]
  Crownhorn["Crownhorn Village"]
  Pixie_Forest["Pixie Forest"]
  Rocky_Mountains["Rocky Mountains"]
  Underwater_Cave["Underwater Cave"]
  Cape_of_Death["Cape of Death"]
  Fall_Forest["Fall Forest"]
  Castle_Basement["Castle Basement"]
  Blackroot_Keep["Blackroot Keep"]
  Dark_Citadel["Dark Citadel"]
  Hadrians_Wall["Hadrian's Wall"]
  Dark_Forest["Dark Forest"]
  Graveyard["Graveyard"]
  Plain_Dead["Plain of the Dead"]
  Town_Dead["Town of the Dead"]
  Stone_Gardens["Stone Gardens"]
  Young_Dragon{{"⚔ Young Dragon (Shield Heights)"}}
  Warlord_Spike{{"⚔ Warlord Spike"}}
  Warlord_Bash{{"⚔ Warlord Bash"}}
  Warlord_Blinder{{"⚔ Warlord Blinder"}}
  Warlord_Hammer{{"⚔ Warlord Hammer"}}
  Warlord_Lucan{{"⚔ Warlord Lucan"}}
  Warlord_Slasher{{"⚔ Warlord Slasher"}}
  Ogre{{"⚔ Ogre (giant tree)"}}
  Warlord_Viper{{"⚔ Warlord Viper"}}
  Morgana{{"⚔ Morgana"}}
  Camelot --> Forest_Camelot
  Forest_Camelot --> Lady_Lake
  Lady_Lake --> Wall_Flames
  Wall_Flames --> Shield_Heights
  Warlord_Spike -->|"Gates south of the Wall of Flames open"| Welton
  Welton --> Blacksmith
  Welton --> Cliffs_Ocean
  Welton --> Gruesome_Keep
  Warlord_Bash --> Blinders_Way
  Blinders_Way --> Castle_Sanguine
  Warlord_Blinder --> Swamp
  Swamp --> Mountains_W_Swamp
  Swamp --> Castle_Stone
  Warlord_Hammer --> Northern_Forest
  Warlord_Lucan --> Crownhorn
  Crownhorn --> Pixie_Forest
  Pixie_Forest --> Rocky_Mountains
  Crownhorn --> Underwater_Cave
  Rocky_Mountains --> Cape_of_Death
  Fall_Forest --> Castle_Basement
  Castle_Basement --> Blackroot_Keep
  Castle_Basement --> Dark_Citadel
  Hadrians_Wall --> Dark_Forest
  Dark_Forest --> Graveyard
  Graveyard --> Plain_Dead
  Plain_Dead --> Town_Dead
  Town_Dead --> Stone_Gardens
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Young_Dragon,Warlord_Spike,Warlord_Bash,Warlord_Blinder,Warlord_Hammer,Warlord_Lucan,Warlord_Slasher,Ogre,Warlord_Viper,Morgana boss;
```

## Achievement dependencies

```mermaid
flowchart LR
  Staff_Glitch(["⚠ Collect all 6 Staff pieces before Viper"])
  Warlord_Viper{{"⚔ Warlord Viper"}}
  Forest_Camelot["Forest near Camelot and Castle Tintagel"]
  Ach_628522(["🏆 Wise as the Sphinx"])
  Young_Dragon{{"⚔ Young Dragon (Shield Heights)"}}
  Ach_629035(["🏆 The Best Offense Is DEFENSE!"])
  Ach_629036(["🏆 Robin Hood's Challenge"])
  Lady_Lake["Lady of the Lake"]
  Ach_629254(["🏆 Excalibur! Be My Strength!"])
  Warlord_Spike{{"⚔ Warlord Spike"}}
  Ach_630365(["🏆 1 Down, 11 to Go!"])
  Ach_630366(["🏆 Guillaume Tell's Challenge"])
  Ach_630367(["🏆 Spike Failed the Sphinx's Riddle"])
  Gruesome_Keep["Gruesome Keep"]
  Ach_630403(["🏆 Precise as a Kraken"])
  Warlord_Bash{{"⚔ Warlord Bash"}}
  Ach_630404(["🏆 Walking Simulator Act. 1 Complete"])
  Ach_630405(["🏆 Simon Says... Don't Move!"])
  Ach_630406(["🏆 Arjuna's Challenge"])
  Blinders_Way["Blinder's Way"]
  Ach_630407(["🏆 Sharp as an Eagle"])
  Warlord_Blinder{{"⚔ Warlord Blinder"}}
  Ach_630408(["🏆 You Can't See Me Now!"])
  Ach_630409(["🏆 Houyi's Challenge"])
  Swamp["Swamp of Zagar"]
  Ach_630506(["🏆 Fearless as a Lion"])
  Mountains_W_Swamp["Mountains west of the Swamp of Zagar"]
  Ach_630507(["🏆 Fast as Cerberus"])
  Warlord_Hammer{{"⚔ Warlord Hammer"}}
  Ach_630508(["🏆 Knights of Justice Use the Ban Hammer"])
  Ach_630509(["🏆 Ullr's Challenge"])
  Ach_630510(["🏆 It SPAMtAstic!"])
  Northern_Forest["Northern Forest"]
  Ach_630518(["🏆 Everything but A-MAZE-ing"])
  Warlord_Lucan{{"⚔ Warlord Lucan"}}
  Ach_630519(["🏆 Whoa, We're Halfway There! Whoa-oh, Living on a Prayer"])
  Ach_630561(["🏆 Another Brick in the Wall"])
  Crownhorn["Crownhorn Village"]
  Ach_630562(["🏆 Reckless as a Ram"])
  Ach_630563(["🏆 Lug's Greatest Challenge"])
  Rocky_Mountains["Rocky Mountains"]
  Ach_630571(["🏆 Black Cloth, Single Handed Sword, No Shield? Are You Kirito?"])
  Underwater_Cave["Underwater Cave"]
  Ach_630668(["🏆 Brave as a Falcon"])
  Cape_of_Death["Cape of Death"]
  Ach_630671(["🏆 Wild as a Black Panther"])
  Warlord_Slasher{{"⚔ Warlord Slasher"}}
  Ach_630672(["🏆 Evil Jumpman Vanquished"])
  Ach_630673(["🏆 Okwaho's Challenge"])
  Ach_630674(["🏆 No More Walking Simulator"])
  Staff[/"Staff of Rhiothamus (6 pieces)"/]
  Ach_630686(["🏆 This Game Is as Broken as the Staff of Rhinoceros"])
  Blackroot_Keep["Blackroot Keep"]
  Ach_630676(["🏆 Snake Way's Reward"])
  Dark_Citadel["Dark Citadel"]
  Ach_630677(["🏆 Solid as a Wall"])
  Ach_630687(["🏆 From Now On, It's a Walk in the Park"])
  Ach_630688(["🏆 How Can I Take a Shield When I Have a Two-Handed Axe?"])
  Ach_630689(["🏆 Nothing in the Head, Everything in the Arms!"])
  Hadrians_Wall["Hadrian's Wall"]
  Ach_630690(["🏆 As Deft with His Hands as a Snake"])
  Ach_630755(["🏆 Where Did I Find Tone's Shield?"])
  Dark_Forest["Dark Forest"]
  Ach_630850(["🏆 Why Was It Unguarded?"])
  Morgana{{"⚔ Morgana"}}
  Ach_631064(["🏆 TOUCHDOWN!"])
  Staff_Glitch -.->|missable before| Warlord_Viper
  Forest_Camelot -->|unlocks| Ach_628522
  Young_Dragon -->|unlocks| Ach_629035
  Young_Dragon -->|unlocks| Ach_629036
  Lady_Lake -->|unlocks| Ach_629254
  Warlord_Spike -->|unlocks| Ach_630365
  Warlord_Spike -->|unlocks| Ach_630366
  Warlord_Spike -->|unlocks| Ach_630367
  Gruesome_Keep -->|unlocks| Ach_630403
  Warlord_Bash -->|unlocks| Ach_630404
  Warlord_Bash -->|unlocks| Ach_630405
  Warlord_Bash -->|unlocks| Ach_630406
  Blinders_Way -->|unlocks| Ach_630407
  Warlord_Blinder -->|unlocks| Ach_630408
  Warlord_Blinder -->|unlocks| Ach_630409
  Swamp -->|unlocks| Ach_630506
  Mountains_W_Swamp -->|unlocks| Ach_630507
  Warlord_Hammer -->|unlocks| Ach_630508
  Warlord_Hammer -->|unlocks| Ach_630509
  Warlord_Hammer -->|unlocks| Ach_630510
  Northern_Forest -->|unlocks| Ach_630518
  Warlord_Lucan -->|unlocks| Ach_630519
  Warlord_Lucan -->|unlocks| Ach_630561
  Crownhorn -->|unlocks| Ach_630562
  Crownhorn -->|unlocks| Ach_630563
  Rocky_Mountains -->|unlocks| Ach_630571
  Underwater_Cave -->|unlocks| Ach_630668
  Cape_of_Death -->|unlocks| Ach_630671
  Warlord_Slasher -->|unlocks| Ach_630672
  Warlord_Slasher -->|unlocks| Ach_630673
  Warlord_Slasher -->|unlocks| Ach_630674
  Staff -->|unlocks| Ach_630686
  Blackroot_Keep -->|unlocks| Ach_630676
  Dark_Citadel -->|unlocks| Ach_630677
  Warlord_Viper -->|unlocks| Ach_630687
  Warlord_Viper -->|unlocks| Ach_630688
  Warlord_Viper -->|unlocks| Ach_630689
  Hadrians_Wall -->|unlocks| Ach_630690
  Hadrians_Wall -->|unlocks| Ach_630755
  Dark_Forest -->|unlocks| Ach_630850
  Morgana -->|unlocks| Ach_631064
  Ach_630686 -->|requires| Ach_630690
```

## Chapter 1: Excalibur and Breeze's Key (Shield Heights and Castle Tintagel)

```mermaid
flowchart TD
  Camelot["Camelot Castle"]
  Forest_Camelot["Forest near Camelot and Castle Tintagel"]
  Lady_Lake["Lady of the Lake"]
  Wall_Flames["Wall of Flames"]
  Shield_Heights["Shield Heights"]
  Castle_Tintagel["Castle Tintagel"]
  Young_Dragon{{"⚔ Young Dragon (Shield Heights)"}}
  Warlord_Spike{{"⚔ Warlord Spike"}}
  Warlord_Bash{{"⚔ Warlord Bash"}}
  Warlord_Blinder{{"⚔ Warlord Blinder"}}
  Warlord_Hammer{{"⚔ Warlord Hammer"}}
  Warlord_Lucan{{"⚔ Warlord Lucan"}}
  Warlord_Slasher{{"⚔ Warlord Slasher"}}
  Ogre{{"⚔ Ogre (giant tree)"}}
  Warlord_Viper{{"⚔ Warlord Viper"}}
  Morgana{{"⚔ Morgana"}}
  Camelot --> Forest_Camelot
  Forest_Camelot --> Lady_Lake
  Lady_Lake --> Wall_Flames
  Wall_Flames --> Shield_Heights
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Young_Dragon,Warlord_Spike,Warlord_Bash,Warlord_Blinder,Warlord_Hammer,Warlord_Lucan,Warlord_Slasher,Ogre,Warlord_Viper,Morgana boss;
```

## Chapter 2: Gallop's Key (Welton Village and Gruesome Keep)

```mermaid
flowchart TD
  Welton["Welton Village"]
  Blacksmith["Blacksmith"]
  Cliffs_Ocean["Cliffs by the Ocean"]
  Gruesome_Keep["Gruesome Keep"]
  Warlord_Bash{{"⚔ Warlord Bash"}}
  Warlord_Blinder{{"⚔ Warlord Blinder"}}
  Warlord_Hammer{{"⚔ Warlord Hammer"}}
  Warlord_Lucan{{"⚔ Warlord Lucan"}}
  Warlord_Slasher{{"⚔ Warlord Slasher"}}
  Ogre{{"⚔ Ogre (giant tree)"}}
  Warlord_Viper{{"⚔ Warlord Viper"}}
  Morgana{{"⚔ Morgana"}}
  Welton --> Blacksmith
  Welton --> Cliffs_Ocean
  Welton --> Gruesome_Keep
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Warlord_Bash,Warlord_Blinder,Warlord_Hammer,Warlord_Lucan,Warlord_Slasher,Ogre,Warlord_Viper,Morgana boss;
```

## Chapter 3: Wally's Key (Blinder's Way and Castle Sanguine)

```mermaid
flowchart TD
  Welton["Welton Village"]
  Blinders_Way["Blinder's Way"]
  Castle_Sanguine["Castle Sanguine"]
  Warlord_Bash{{"⚔ Warlord Bash"}}
  Warlord_Blinder{{"⚔ Warlord Blinder"}}
  Warlord_Hammer{{"⚔ Warlord Hammer"}}
  Warlord_Lucan{{"⚔ Warlord Lucan"}}
  Warlord_Slasher{{"⚔ Warlord Slasher"}}
  Ogre{{"⚔ Ogre (giant tree)"}}
  Warlord_Viper{{"⚔ Warlord Viper"}}
  Morgana{{"⚔ Morgana"}}
  Warlord_Bash --> Blinders_Way
  Blinders_Way --> Castle_Sanguine
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Warlord_Bash,Warlord_Blinder,Warlord_Hammer,Warlord_Lucan,Warlord_Slasher,Ogre,Warlord_Viper,Morgana boss;
```

## Chapter 4: Phil's Key (Swamp of Zagar and Castle Stone)

```mermaid
flowchart TD
  Swamp["Swamp of Zagar"]
  Mountains_W_Swamp["Mountains west of the Swamp of Zagar"]
  Castle_Stone["Castle Stone"]
  Warlord_Hammer{{"⚔ Warlord Hammer"}}
  Warlord_Lucan{{"⚔ Warlord Lucan"}}
  Warlord_Slasher{{"⚔ Warlord Slasher"}}
  Ogre{{"⚔ Ogre (giant tree)"}}
  Warlord_Viper{{"⚔ Warlord Viper"}}
  Morgana{{"⚔ Morgana"}}
  Swamp --> Mountains_W_Swamp
  Swamp --> Castle_Stone
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Warlord_Hammer,Warlord_Lucan,Warlord_Slasher,Ogre,Warlord_Viper,Morgana boss;
```

## Chapter 5: Tone's and Brick's Keys (Gnome Woods and Castle Vilor)

```mermaid
flowchart TD
  Swamp["Swamp of Zagar"]
  Northern_Forest["Northern Forest"]
  Castle_Vilor["Castle Vilor"]
  Warlord_Hammer{{"⚔ Warlord Hammer"}}
  Warlord_Lucan{{"⚔ Warlord Lucan"}}
  Warlord_Slasher{{"⚔ Warlord Slasher"}}
  Ogre{{"⚔ Ogre (giant tree)"}}
  Warlord_Viper{{"⚔ Warlord Viper"}}
  Morgana{{"⚔ Morgana"}}
  Warlord_Hammer --> Northern_Forest
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Warlord_Hammer,Warlord_Lucan,Warlord_Slasher,Ogre,Warlord_Viper,Morgana boss;
```

## Chapter 6: Lug's and Darren's Keys (Crownhorn Village and the Cape of Death)

```mermaid
flowchart TD
  Crownhorn["Crownhorn Village"]
  Pixie_Forest["Pixie Forest"]
  Rocky_Mountains["Rocky Mountains"]
  Underwater_Cave["Underwater Cave"]
  Cape_of_Death["Cape of Death"]
  Warlord_Slasher{{"⚔ Warlord Slasher"}}
  Ogre{{"⚔ Ogre (giant tree)"}}
  Warlord_Viper{{"⚔ Warlord Viper"}}
  Morgana{{"⚔ Morgana"}}
  Crownhorn --> Pixie_Forest
  Pixie_Forest --> Rocky_Mountains
  Crownhorn --> Underwater_Cave
  Rocky_Mountains --> Cape_of_Death
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Warlord_Slasher,Ogre,Warlord_Viper,Morgana boss;
```

## Chapter 7: Zeke's and Trunk's Keys, the Staff of Rhiothamus and Hadrian's Wall

```mermaid
flowchart TD
  Camelot["Camelot Castle"]
  Fall_Forest["Fall Forest"]
  Castle_Basement["Castle Basement"]
  Blackroot_Keep["Blackroot Keep"]
  Dark_Citadel["Dark Citadel"]
  Hadrians_Wall["Hadrian's Wall"]
  Young_Dragon{{"⚔ Young Dragon (Shield Heights)"}}
  Warlord_Spike{{"⚔ Warlord Spike"}}
  Warlord_Bash{{"⚔ Warlord Bash"}}
  Warlord_Blinder{{"⚔ Warlord Blinder"}}
  Warlord_Hammer{{"⚔ Warlord Hammer"}}
  Warlord_Lucan{{"⚔ Warlord Lucan"}}
  Warlord_Slasher{{"⚔ Warlord Slasher"}}
  Ogre{{"⚔ Ogre (giant tree)"}}
  Warlord_Viper{{"⚔ Warlord Viper"}}
  Morgana{{"⚔ Morgana"}}
  Fall_Forest --> Castle_Basement
  Castle_Basement --> Blackroot_Keep
  Castle_Basement --> Dark_Citadel
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Young_Dragon,Warlord_Spike,Warlord_Bash,Warlord_Blinder,Warlord_Hammer,Warlord_Lucan,Warlord_Slasher,Ogre,Warlord_Viper,Morgana boss;
```

## Chapter 8: Lancelot's and Arthur's Keys (Dark Forest, Plain of the Dead and Stone Gardens)

```mermaid
flowchart TD
  Hadrians_Wall["Hadrian's Wall"]
  Dark_Forest["Dark Forest"]
  Graveyard["Graveyard"]
  Plain_Dead["Plain of the Dead"]
  Town_Dead["Town of the Dead"]
  Stone_Gardens["Stone Gardens"]
  Morgana{{"⚔ Morgana"}}
  Hadrians_Wall --> Dark_Forest
  Dark_Forest --> Graveyard
  Graveyard --> Plain_Dead
  Plain_Dead --> Town_Dead
  Town_Dead --> Stone_Gardens
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Morgana boss;
```
