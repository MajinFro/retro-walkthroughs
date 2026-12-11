# Knowledge graph — game 7045

Nodes: 14 · Edges: 15

## Progression flow

```mermaid
flowchart TD
  Game_Setup["Game Setup"]
  Jeopardy_Round["Jeopardy!"]
  Daily_Double["Daily Double"]
  Double_Jeopardy["Double Jeopardy!"]
  Final_Jeopardy["Final Jeopardy!"]
  Game_Setup -->|"board appears"| Jeopardy_Round
  Jeopardy_Round -->|"board completed"| Double_Jeopardy
  Double_Jeopardy -->|"players with winnings"| Final_Jeopardy
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
```

## Achievement dependencies

```mermaid
flowchart LR
  Jeopardy_Round["Jeopardy!"]
  Ach_654585(["🏆 Row, Row, Row Your Boat"])
  Ach_654589(["🏆 Totally Didn't Look Up Answers?"])
  Daily_Double["Daily Double"]
  Ach_654590(["🏆 Double (Double Trouble) Trouble"])
  Double_Jeopardy["Double Jeopardy!"]
  Ach_653375(["🏆 Not Doing the 'What Is' Bit Here Sorry."])
  Ach_653376(["🏆 Free Money Seal of Disapproval"])
  Big_Winner["Tonight's Big Winner"]
  Ach_656562(["🏆 You've Won, Now Go Play Something Else!"])
  Ach_656563(["🏆 10 Second Difference, Oh My!"])
  Ach_656570(["🏆 They Never Stood a Chance"])
  Game_Setup["Game Setup"]
  Jeopardy_Round -->|unlocks| Ach_654585
  Jeopardy_Round -->|unlocks| Ach_654589
  Daily_Double -->|unlocks| Ach_654590
  Double_Jeopardy -->|unlocks| Ach_653375
  Double_Jeopardy -->|unlocks| Ach_653376
  Big_Winner -->|unlocks| Ach_656562
  Big_Winner -->|unlocks| Ach_656563
  Big_Winner -->|unlocks| Ach_656570
  Game_Setup -->|requires| Ach_656563
```

## Chapter 1: Game Setup and the Jeopardy! Round

```mermaid
flowchart TD
  Game_Setup["Game Setup"]
  Jeopardy_Round["Jeopardy!"]
  Daily_Double["Daily Double"]
  Game_Setup -->|"board appears"| Jeopardy_Round
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
```

## Chapter 2: Double Jeopardy!

```mermaid
flowchart TD
  Double_Jeopardy["Double Jeopardy!"]
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
```

## Chapter 3: Final Jeopardy! and Tonight's Big Winner

```mermaid
flowchart TD
  Final_Jeopardy["Final Jeopardy!"]
  classDef ponr fill:#7f1d1d,stroke:#f87171,color:#fff;
  classDef boss fill:#4c1d95,stroke:#a78bfa,color:#fff;
```
