# Knowledge graph — game 669

Nodes: 121 · Edges: 120

## Progression flow

```mermaid
flowchart TD
  Tarin_House["Tarin's House"]
  Mabe_Village["Mabe Village"]
  Town_Tool_Shop["Town Tool Shop"]
  Trendy_Game["Trendy Game"]
  Fishing_Pond["Fishing Pond"]
  Toronbo_Shores["Toronbo Shores"]
  Mysterious_Woods["Mysterious Woods"]
  Witch_Hut["Witch's Hut"]
  Tail_Cave["Tail Cave"]
  Moldorm{{"⚔ Moldorm"}}
  Moblin_Cave["Moblin Cave"]
  King_Moblin{{"⚔ King Moblin"}}
  Goponga_Swamp["Goponga Swamp"]
  Bottle_Grotto["Bottle Grotto"]
  Genie{{"⚔ Genie"}}
  Koholint_Prairie["Koholint Prairie"]
  Ukuku_Prairie["Ukuku Prairie"]
  Seashell_Mansion["Seashell Mansion"]
  Richard_Villa["Richard's Villa"]
  Kanalet_Castle["Kanalet Castle"]
  Pothole_Field["Pothole Field"]
  Key_Cavern["Key Cavern"]
  Slime_Eyes{{"⚔ Slime Eyes"}}
  Dream_Shrine["Dream Shrine"]
  Animal_Village["Animal Village"]
  Yarna_Desert["Yarna Desert"]
  Lanmola{{"⚔ Lanmola"}}
  Tal_Tal_Heights["Tal Tal Heights"]
  Angler_Tunnel["Angler's Tunnel"]
  Angler_Fish{{"⚔ Angler Fish"}}
  Martha_Bay["Martha's Bay"]
  Ghost_House["Ghost's House"]
  Cemetery["Cemetery"]
  Catfish_Maw["Catfish's Maw"]
  Slime_Eel{{"⚔ Slime Eel"}}
  Rapids_Ride["Rapids Ride"]
  Face_Shrine_Area["Face Shrine Area"]
  Southern_Shrine["Southern Shrine"]
  Armos_Knight{{"⚔ Armos Knight"}}
  Face_Shrine["Face Shrine"]
  Facade{{"⚔ Facade"}}
  Signpost_Maze["Signpost Maze"]
  Tal_Tal_Mountain_Range["Tal Tal Mountain Range"]
  Eagle_Tower["Eagle's Tower"]
  Evil_Eagle{{"⚔ Evil Eagle"}}
  Turtle_Rock["Turtle Rock"]
  Hot_Head{{"⚔ Hot Head"}}
  Wind_Fish_Egg["Wind Fish's Egg"]
  Shadow_Nightmares{{"⚔ Shadow Nightmares (Dethl)"}}
  Final_Save>"⛔ Last save point before the Wind Fish's Egg"]
  Tarin_House --> Mabe_Village
  Mabe_Village --> Toronbo_Shores
  Mabe_Village --> Mysterious_Woods
  Mysterious_Woods --> Witch_Hut
  Mysterious_Woods -->|"Tail Key"| Tail_Cave
  Moldorm -->|"BowWow kidnapped"| Moblin_Cave
  King_Moblin --> Goponga_Swamp
  Mabe_Village --> Town_Tool_Shop
  Goponga_Swamp --> Bottle_Grotto
  Genie --> Ukuku_Prairie
  Ukuku_Prairie --> Seashell_Mansion
  Ukuku_Prairie --> Richard_Villa
  Richard_Villa --> Kanalet_Castle
  Pothole_Field -->|"Slime Key"| Key_Cavern
  Slime_Eyes --> Dream_Shrine
  Mabe_Village -->|"Marin moves the walrus"| Animal_Village
  Animal_Village --> Yarna_Desert
  Tal_Tal_Heights --> Angler_Tunnel
  Angler_Fish --> Martha_Bay
  Animal_Village -->|"Ghost follows Link"| Ghost_House
  Martha_Bay --> Catfish_Maw
  Slime_Eel --> Rapids_Ride
  Rapids_Ride --> Face_Shrine_Area
  Face_Shrine_Area --> Southern_Shrine
  Facade --> Signpost_Maze
  Tal_Tal_Mountain_Range --> Eagle_Tower
  Evil_Eagle --> Turtle_Rock
  Hot_Head -->|"26 shells"| Seashell_Mansion
  Hot_Head --> Final_Save
  Final_Save --> Wind_Fish_Egg
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Final_Save ponr;
  class Moldorm,King_Moblin,Genie,Slime_Eyes,Lanmola,Angler_Fish,Slime_Eel,Armos_Knight,Facade,Evil_Eagle,Hot_Head,Shadow_Nightmares boss;
```

## Achievement dependencies

```mermaid
flowchart LR
  Koholint_Sword[/"Level 2 Sword (Seashell Mansion)"/]
  Shell_Lockout(["⚠ Seashell Sword lockout"])
  Sword[/"Sword"/]
  Ach_1717(["🏆 The Beginning of an Adventure"])
  Moldorm{{"⚔ Moldorm"}}
  Ach_1720(["🏆 A Tail Cello"])
  Genie{{"⚔ Genie"}}
  Ach_1724(["🏆 Bottle Horn"])
  Slime_Eyes{{"⚔ Slime Eyes"}}
  Ach_1728(["🏆 Cavern Bell"])
  Angler_Fish{{"⚔ Angler Fish"}}
  Ach_1734(["🏆 Angler's Harp"])
  Slime_Eel{{"⚔ Slime Eel"}}
  Ach_1737(["🏆 Catfish's Marimba"])
  Facade{{"⚔ Facade"}}
  Ach_1742(["🏆 Triangle Face"])
  Evil_Eagle{{"⚔ Evil Eagle"}}
  Ach_1744(["🏆 Eagle Organ"])
  Hot_Head{{"⚔ Hot Head"}}
  Ach_1747(["🏆 Turtle Drum"])
  Shadow_Nightmares{{"⚔ Shadow Nightmares (Dethl)"}}
  Ach_1748(["🏆 It Was All a Dream"])
  Ach_1750(["🏆 A Dream Come True"])
  Boomerang[/"Boomerang"/]
  Ach_1740(["🏆 Washed Up Returner"])
  Shovel[/"Shovel"/]
  Ach_647670(["🏆 Expensive for a Spade, But I Won't Resort to Thievery"])
  Bow[/"Bow"/]
  Ach_647671(["🏆 A Bit More Expensive and My Coin Pouch Would Be Insufficient"])
  Town_Tool_Shop["Town Tool Shop"]
  Ach_647672(["🏆 A Little Distracted, Are You?"])
  Frog_Song[/"Frog's Song of Soul"/]
  Ach_1739(["🏆 Music Man"])
  Mysterious_Woods["Mysterious Woods"]
  Ach_647673(["🏆 Powder Enthusiast"])
  Martha_Bay["Martha's Bay"]
  Ach_647674(["🏆 Bombastic Side Eyes"])
  Tal_Tal_Mountain_Range["Tal Tal Mountain Range"]
  Ach_647675(["🏆 Unencumbered"])
  Magnifying_Lens[/"Magnifying Lens"/]
  Ach_647676(["🏆 True Sight"])
  Seashell_Mansion["Seashell Mansion"]
  Ach_647667(["🏆 Building a Shiny Collection"])
  Ach_647668(["🏆 Shinies Piling Up"])
  Ach_1736(["🏆 She Sells Seashells by the Sea Shore"])
  Ach_647669(["🏆 Every Nook and Trinket"])
  Ach_1727(["🏆 Slumbering Heart"])
  Turtle_Rock["Turtle Rock"]
  Ach_1745(["🏆 Awakened Heart"])
  Tail_Cave["Tail Cave"]
  Ach_647659(["🏆 Dungeon Delver"])
  Bottle_Grotto["Bottle Grotto"]
  Ach_647660(["🏆 Treasures of the Swamp"])
  Key_Cavern["Key Cavern"]
  Ach_647661(["🏆 Slimy Chests"])
  Angler_Tunnel["Angler's Tunnel"]
  Ach_647662(["🏆 Secret Goodies Behind the Waterfall"])
  Catfish_Maw["Catfish's Maw"]
  Ach_647663(["🏆 Sunken Boxes"])
  Face_Shrine["Face Shrine"]
  Ach_647664(["🏆 Enshrined Riches"])
  Eagle_Tower["Eagle's Tower"]
  Ach_647665(["🏆 Sky Trove"])
  Ach_647666(["🏆 I Like Turtles"])
  Ach_647677(["🏆 Careful Planning Pays Off"])
  Ach_647854(["🏆 Tail Blazer"])
  Ach_647855(["🏆 Got Through the Grotto"])
  Ach_647856(["🏆 Just a Key and I'll Do This in No Time"])
  Ach_647857(["🏆 It's Link's Tunnel's Now"])
  Ach_647858(["🏆 Maw-Dropper"])
  Ach_647859(["🏆 Face It, You Can't Catch Me"])
  Ach_647860(["🏆 Speedy Climb"])
  Ach_647861(["🏆 The Tale of the Turtle and the Boy from Koholint"])
  Ach_647895(["🏆 Whack-a-Tail"])
  Ach_647896(["🏆 Bottle Blast"])
  Ach_647897(["🏆 Two for One"])
  Ach_647898(["🏆 Keep Swimming"])
  Ach_647899(["🏆 Come Out and Play!"])
  Ach_647900(["🏆 Let's Save a Few Tiles"])
  Ach_647901(["🏆 Hook, Line and Sinker"])
  Ach_647902(["🏆 Favorite Spot"])
  Ach_647903(["🏆 The End of the Nightmare"])
  Koholint_Sword -.->|missable before| Shell_Lockout
  Sword -->|unlocks| Ach_1717
  Moldorm -->|unlocks| Ach_1720
  Genie -->|unlocks| Ach_1724
  Slime_Eyes -->|unlocks| Ach_1728
  Angler_Fish -->|unlocks| Ach_1734
  Slime_Eel -->|unlocks| Ach_1737
  Facade -->|unlocks| Ach_1742
  Evil_Eagle -->|unlocks| Ach_1744
  Hot_Head -->|unlocks| Ach_1747
  Shadow_Nightmares -->|unlocks| Ach_1748
  Shadow_Nightmares -->|unlocks| Ach_1750
  Boomerang -->|unlocks| Ach_1740
  Shovel -->|unlocks| Ach_647670
  Bow -->|unlocks| Ach_647671
  Town_Tool_Shop -->|unlocks| Ach_647672
  Frog_Song -->|unlocks| Ach_1739
  Mysterious_Woods -->|unlocks| Ach_647673
  Martha_Bay -->|unlocks| Ach_647674
  Tal_Tal_Mountain_Range -->|unlocks| Ach_647675
  Magnifying_Lens -->|unlocks| Ach_647676
  Seashell_Mansion -->|unlocks| Ach_647667
  Seashell_Mansion -->|unlocks| Ach_647668
  Koholint_Sword -->|unlocks| Ach_1736
  Seashell_Mansion -->|unlocks| Ach_647669
  Slime_Eyes -->|unlocks| Ach_1727
  Turtle_Rock -->|unlocks| Ach_1745
  Tail_Cave -->|unlocks| Ach_647659
  Bottle_Grotto -->|unlocks| Ach_647660
  Key_Cavern -->|unlocks| Ach_647661
  Angler_Tunnel -->|unlocks| Ach_647662
  Catfish_Maw -->|unlocks| Ach_647663
  Face_Shrine -->|unlocks| Ach_647664
  Eagle_Tower -->|unlocks| Ach_647665
  Turtle_Rock -->|unlocks| Ach_647666
  Tail_Cave -->|unlocks| Ach_647677
  Tail_Cave -->|unlocks| Ach_647854
  Bottle_Grotto -->|unlocks| Ach_647855
  Key_Cavern -->|unlocks| Ach_647856
  Angler_Tunnel -->|unlocks| Ach_647857
  Catfish_Maw -->|unlocks| Ach_647858
  Face_Shrine -->|unlocks| Ach_647859
  Eagle_Tower -->|unlocks| Ach_647860
  Turtle_Rock -->|unlocks| Ach_647861
  Moldorm -->|unlocks| Ach_647895
  Genie -->|unlocks| Ach_647896
  Slime_Eyes -->|unlocks| Ach_647897
  Angler_Fish -->|unlocks| Ach_647898
  Slime_Eel -->|unlocks| Ach_647899
  Facade -->|unlocks| Ach_647900
  Evil_Eagle -->|unlocks| Ach_647901
  Hot_Head -->|unlocks| Ach_647902
  Shadow_Nightmares -->|unlocks| Ach_647903
```

## Chapter 1: Waking Up on Koholint: Mabe Village and Tail Cave

```mermaid
flowchart TD
  Tarin_House["Tarin's House"]
  Mabe_Village["Mabe Village"]
  Trendy_Game["Trendy Game"]
  Fishing_Pond["Fishing Pond"]
  Toronbo_Shores["Toronbo Shores"]
  Mysterious_Woods["Mysterious Woods"]
  Witch_Hut["Witch's Hut"]
  Tail_Cave["Tail Cave"]
  Moldorm{{"⚔ Moldorm"}}
  King_Moblin{{"⚔ King Moblin"}}
  Genie{{"⚔ Genie"}}
  Slime_Eyes{{"⚔ Slime Eyes"}}
  Lanmola{{"⚔ Lanmola"}}
  Angler_Fish{{"⚔ Angler Fish"}}
  Slime_Eel{{"⚔ Slime Eel"}}
  Armos_Knight{{"⚔ Armos Knight"}}
  Facade{{"⚔ Facade"}}
  Evil_Eagle{{"⚔ Evil Eagle"}}
  Hot_Head{{"⚔ Hot Head"}}
  Shadow_Nightmares{{"⚔ Shadow Nightmares (Dethl)"}}
  Final_Save>"⛔ Last save point before the Wind Fish's Egg"]
  Tarin_House --> Mabe_Village
  Mabe_Village --> Toronbo_Shores
  Mabe_Village --> Mysterious_Woods
  Mysterious_Woods --> Witch_Hut
  Mysterious_Woods -->|"Tail Key"| Tail_Cave
  Hot_Head --> Final_Save
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Final_Save ponr;
  class Moldorm,King_Moblin,Genie,Slime_Eyes,Lanmola,Angler_Fish,Slime_Eel,Armos_Knight,Facade,Evil_Eagle,Hot_Head,Shadow_Nightmares boss;
```

## Chapter 2: BowWow, the Shovel and Bottle Grotto

```mermaid
flowchart TD
  Town_Tool_Shop["Town Tool Shop"]
  Mysterious_Woods["Mysterious Woods"]
  Tail_Cave["Tail Cave"]
  Moldorm{{"⚔ Moldorm"}}
  Moblin_Cave["Moblin Cave"]
  King_Moblin{{"⚔ King Moblin"}}
  Goponga_Swamp["Goponga Swamp"]
  Bottle_Grotto["Bottle Grotto"]
  Genie{{"⚔ Genie"}}
  Slime_Eyes{{"⚔ Slime Eyes"}}
  Mysterious_Woods -->|"Tail Key"| Tail_Cave
  Moldorm -->|"BowWow kidnapped"| Moblin_Cave
  King_Moblin --> Goponga_Swamp
  Goponga_Swamp --> Bottle_Grotto
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Moldorm,King_Moblin,Genie,Slime_Eyes boss;
```

## Chapter 3: Golden Leaves and Key Cavern

```mermaid
flowchart TD
  Ukuku_Prairie["Ukuku Prairie"]
  Seashell_Mansion["Seashell Mansion"]
  Richard_Villa["Richard's Villa"]
  Kanalet_Castle["Kanalet Castle"]
  Pothole_Field["Pothole Field"]
  Key_Cavern["Key Cavern"]
  Slime_Eyes{{"⚔ Slime Eyes"}}
  Ukuku_Prairie --> Seashell_Mansion
  Ukuku_Prairie --> Richard_Villa
  Richard_Villa --> Kanalet_Castle
  Pothole_Field -->|"Slime Key"| Key_Cavern
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Slime_Eyes boss;
```

## Chapter 4: The Ocarina, Yarna Desert and Angler's Tunnel

```mermaid
flowchart TD
  Mabe_Village["Mabe Village"]
  Moldorm{{"⚔ Moldorm"}}
  King_Moblin{{"⚔ King Moblin"}}
  Genie{{"⚔ Genie"}}
  Slime_Eyes{{"⚔ Slime Eyes"}}
  Dream_Shrine["Dream Shrine"]
  Animal_Village["Animal Village"]
  Yarna_Desert["Yarna Desert"]
  Lanmola{{"⚔ Lanmola"}}
  Tal_Tal_Heights["Tal Tal Heights"]
  Angler_Tunnel["Angler's Tunnel"]
  Angler_Fish{{"⚔ Angler Fish"}}
  Slime_Eel{{"⚔ Slime Eel"}}
  Armos_Knight{{"⚔ Armos Knight"}}
  Facade{{"⚔ Facade"}}
  Evil_Eagle{{"⚔ Evil Eagle"}}
  Hot_Head{{"⚔ Hot Head"}}
  Shadow_Nightmares{{"⚔ Shadow Nightmares (Dethl)"}}
  Final_Save>"⛔ Last save point before the Wind Fish's Egg"]
  Slime_Eyes --> Dream_Shrine
  Mabe_Village -->|"Marin moves the walrus"| Animal_Village
  Animal_Village --> Yarna_Desert
  Tal_Tal_Heights --> Angler_Tunnel
  Hot_Head --> Final_Save
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Final_Save ponr;
  class Moldorm,King_Moblin,Genie,Slime_Eyes,Lanmola,Angler_Fish,Slime_Eel,Armos_Knight,Facade,Evil_Eagle,Hot_Head,Shadow_Nightmares boss;
```

## Chapter 5: Martha's Bay, the Bow and Catfish's Maw

```mermaid
flowchart TD
  Town_Tool_Shop["Town Tool Shop"]
  Animal_Village["Animal Village"]
  Lanmola{{"⚔ Lanmola"}}
  Angler_Fish{{"⚔ Angler Fish"}}
  Martha_Bay["Martha's Bay"]
  Ghost_House["Ghost's House"]
  Catfish_Maw["Catfish's Maw"]
  Slime_Eel{{"⚔ Slime Eel"}}
  Armos_Knight{{"⚔ Armos Knight"}}
  Facade{{"⚔ Facade"}}
  Evil_Eagle{{"⚔ Evil Eagle"}}
  Hot_Head{{"⚔ Hot Head"}}
  Shadow_Nightmares{{"⚔ Shadow Nightmares (Dethl)"}}
  Final_Save>"⛔ Last save point before the Wind Fish's Egg"]
  Angler_Fish --> Martha_Bay
  Animal_Village -->|"Ghost follows Link"| Ghost_House
  Martha_Bay --> Catfish_Maw
  Hot_Head --> Final_Save
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Final_Save ponr;
  class Lanmola,Angler_Fish,Slime_Eel,Armos_Knight,Facade,Evil_Eagle,Hot_Head,Shadow_Nightmares boss;
```

## Chapter 6: The Rapids and Face Shrine

```mermaid
flowchart TD
  Cemetery["Cemetery"]
  Rapids_Ride["Rapids Ride"]
  Face_Shrine_Area["Face Shrine Area"]
  Southern_Shrine["Southern Shrine"]
  Armos_Knight{{"⚔ Armos Knight"}}
  Face_Shrine["Face Shrine"]
  Facade{{"⚔ Facade"}}
  Evil_Eagle{{"⚔ Evil Eagle"}}
  Hot_Head{{"⚔ Hot Head"}}
  Shadow_Nightmares{{"⚔ Shadow Nightmares (Dethl)"}}
  Final_Save>"⛔ Last save point before the Wind Fish's Egg"]
  Rapids_Ride --> Face_Shrine_Area
  Face_Shrine_Area --> Southern_Shrine
  Hot_Head --> Final_Save
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Final_Save ponr;
  class Armos_Knight,Facade,Evil_Eagle,Hot_Head,Shadow_Nightmares boss;
```

## Chapter 7: The Frog's Song, the Flying Rooster and Eagle's Tower

```mermaid
flowchart TD
  Mabe_Village["Mabe Village"]
  Moldorm{{"⚔ Moldorm"}}
  King_Moblin{{"⚔ King Moblin"}}
  Genie{{"⚔ Genie"}}
  Kanalet_Castle["Kanalet Castle"]
  Slime_Eyes{{"⚔ Slime Eyes"}}
  Lanmola{{"⚔ Lanmola"}}
  Angler_Fish{{"⚔ Angler Fish"}}
  Slime_Eel{{"⚔ Slime Eel"}}
  Armos_Knight{{"⚔ Armos Knight"}}
  Facade{{"⚔ Facade"}}
  Signpost_Maze["Signpost Maze"]
  Tal_Tal_Mountain_Range["Tal Tal Mountain Range"]
  Eagle_Tower["Eagle's Tower"]
  Evil_Eagle{{"⚔ Evil Eagle"}}
  Hot_Head{{"⚔ Hot Head"}}
  Shadow_Nightmares{{"⚔ Shadow Nightmares (Dethl)"}}
  Final_Save>"⛔ Last save point before the Wind Fish's Egg"]
  Facade --> Signpost_Maze
  Tal_Tal_Mountain_Range --> Eagle_Tower
  Hot_Head --> Final_Save
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Final_Save ponr;
  class Moldorm,King_Moblin,Genie,Slime_Eyes,Lanmola,Angler_Fish,Slime_Eel,Armos_Knight,Facade,Evil_Eagle,Hot_Head,Shadow_Nightmares boss;
```

## Chapter 8: Heading West: Turtle Rock

```mermaid
flowchart TD
  Tal_Tal_Mountain_Range["Tal Tal Mountain Range"]
  Evil_Eagle{{"⚔ Evil Eagle"}}
  Turtle_Rock["Turtle Rock"]
  Hot_Head{{"⚔ Hot Head"}}
  Shadow_Nightmares{{"⚔ Shadow Nightmares (Dethl)"}}
  Final_Save>"⛔ Last save point before the Wind Fish's Egg"]
  Evil_Eagle --> Turtle_Rock
  Hot_Head --> Final_Save
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Final_Save ponr;
  class Evil_Eagle,Hot_Head,Shadow_Nightmares boss;
```

## Chapter 9: The Seashell Sword and the Shop Theft

```mermaid
flowchart TD
  Town_Tool_Shop["Town Tool Shop"]
  Seashell_Mansion["Seashell Mansion"]
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
```

## Chapter 10: The Wind Fish's Egg

```mermaid
flowchart TD
  Wind_Fish_Egg["Wind Fish's Egg"]
  Shadow_Nightmares{{"⚔ Shadow Nightmares (Dethl)"}}
  Final_Save>"⛔ Last save point before the Wind Fish's Egg"]
  Final_Save --> Wind_Fish_Egg
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
  class Final_Save ponr;
  class Shadow_Nightmares boss;
```
