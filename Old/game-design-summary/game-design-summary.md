# Game Design Summary

- Source: https://chatgpt.com/share/6b244625-6d10-83ed-b822-ac2543a3f2d7
- Conversation ID: `6b244625-6d10-83ed-b822-ac2543a3f2d7`
- Model: `gpt-4o`

---

## User

Could you summarize what we got so far, i want to do a design specification document?

---

## Assistant

Sure! Here's a **concise summary** of your game design so far, structured in a way that can be used as the foundation for a **Design Specification Document**.

---

# **Game Design Specification - Working Draft**

## **1. Overview**
- **Game Title**: TBD 
- **Genre**: **Post-apocalyptic, Real-time Strategy, Card-based RPG, City-building** 
- **Engine**: Unity 
- **Platform**: PC (initially) 
- **Core Gameplay**: 
 - Players **manage a colony** using cards that represent **characters, buildings, items, and actions**. 
 - **Real-time mechanics**, but paced to be strategic and **not stressful**. 
 - **Resource management and production chains**, with elements inspired by *Factorio* and *The Settlers*. 
 - **Grid-based playing field** where cards interact and **adjacency bonuses** apply. 

## **2. Setting & Narrative**
- **Theme**: **Post-apocalyptic survival** 
- **Backstory**: 
 - In 2034, a **massive asteroid impact** caused global catastrophe, wiping out 95% of the population. 
 - The world is in **ruins**, and the player is one of the survivors, trying to rebuild. 
 - The game **introduces the story through 10 sequential cards at the start**. 
 - **Story cards** are unlocked throughout the game based on player actions. 
 - **Multiple endings**, including:
 - Discovering an **advanced high-tech ark ship** hidden inside a mountain.
 - Military domination, economic superiority, or ultimate survival. 

## **3. Core Mechanics**
### **3.1. Cards System**
- **Card Types**:
 1. **Hero Cards** (Personal character, evolves over time) 
 2. **Unit Cards** (Soldiers, workers, specialists) 
 3. **Building Cards** (Structures that generate resources or provide benefits) 
 4. **Item Cards** (Weapons, armor, tools – can have procedural variations) 
 5. **Action Cards** (Tactical plays, one-time effects, special abilities) 

- **Card Actions**:
 1. **Attack** – Actively engage an enemy card. 
 2. **Defense** – Passive, triggered when attacked. 
 3. **Production** – Triggers automatically at the end of a round. 

- **Card Unlocking**: 
 - Players **start with only their personal card** and must explore, trade, and build to unlock more. 
 - Some cards have **hidden backsides**, revealing new abilities or events under specific conditions. 

### **3.2. Playing Field & Gameplay Flow**
- **Grid-based** playing field where cards are **placed, moved, and interacted with**. 
- The **colony expands over time**, increasing available space and capacity for more cards. 
- The **player's main character determines how many cards can be active** at a time. 

### **3.3. Production & Resources**
- **Resource tracking via GUI** (no physical resource cards). 
- **Resource consumption for new cards** and colony expansion. 
- **Production chains**:
 - Basic resources → Refined goods → Advanced tech/items. 
 - Each refined product should be **usable independently** or as a **crafting material**. 
- **Energy system**: 
 - Weapons, armor, and bots may require **batteries**, but micromanagement should be minimized. 

### **3.4. Character Development**
- **Hero Customization**: 
 - **Character creation** through cards at the start. 
 - Determines **gender, appearance, and abilities**. 
- **Attributes** (instead of traditional RPG stats): 
 - **Combat** – Fighting effectiveness. 
 - **Survival** – Resourcefulness and adaptability. 
 - **Leadership** – Influence and command abilities. 
 - **Engineering** – Construction and tech expertise. 

## **4. Game Progression**
- Players **start with a small outpost** and must **expand** their colony. 
- **Exploration mechanics** allow drawing new cards. 
- Players can **find, trade, or build new cards** through gameplay. 
- **Milestones unlock additional factions and special events.** 
- **Multiple win conditions** (science, military, economic dominance, etc.). 

## **5. Combat & Encounters**
- **Real-time combat** on the playing field. 
- Balances **player skill, card strength, and some randomness**. 
- Enemies can be **raiders, mutants, rogue AI, or rival factions**. 
- **PVE-focused**, but designed to allow potential **PVP mode** later. 

## **6. Art & Visual Design**
- **AI-generated art** for cards and backgrounds. 
- **Minimalistic "felt mat" playing field** with a **thick white dashed border** outlining the active play area. 
- **Card UI Elements**:
 - **Frame color** – Represents **card type**. 
 - **Icon (top-left)** – Shows **subtype**. 
 - **Text (bottom)** – Includes **card name, description, and abilities**. 

## **7. Item System & Procedural Generation**
- **Weapons & Gear** have procedural enhancements: 
 - **Common** – No bonuses. 
 - **Rare** – One enhancement (prefix). 
 - **Legendary** – Two enhancements (prefix + postfix). 
 - Example: **"Fire Sword of the Phoenix"**. 
- **Weapon List** includes:
 - Firearms, energy weapons, melee weapons, and makeshift weapons. 
 - Example weapons: **Titan Railgun, Specter Gauss Rifle, Havoc-12 Shotgun, Rebar Repeater**. 

## **8. AI & NPCs**
- NPC factions interact dynamically, **trading, fighting, or allying** with the player. 
- Some **hidden factions or ancient technology** can be discovered. 
- AI-controlled **raiders, scavengers, and wildlife threats**. 

## **9. Data & Backend**
- **Game data stored in JSON files**, rather than a full SQL database. 
- **SQLite used in Unity** to manage card template data efficiently. 
- **Unity Analytics and Unity Cloud Diagnostics** for player behavior tracking and crash reporting. 

## **10. UI & UX**
- **Real-time but strategic pacing** (not overwhelming). 
- **Minimal micromanagement** after setting up production chains. 
- **GUI-driven resource tracking**, avoiding cluttered card-based tracking. 
- **User feedback system planned for later development**. 

---

### **Next Steps for the Design Spec Document**
1. **Refine each section** with more detailed mechanics. 
2. **Add diagrams** (e.g., card layout, playing field structure). 
3. **Define game balance considerations** (e.g., combat vs. economy pacing). 
4. **Decide on UI wireframes and art style consistency**. 
5. **Outline a prototype development roadmap**. 

Would you like me to format this into a **formal design document** in a separate editable file? 🚀

---

If you want, I can:

- Expand core mechanics section
- Develop prototype roadmap details
- Create UI wireframes and art style outline

---
