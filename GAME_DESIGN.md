# Project Ascension — GAME_DESIGN.md

## 1. High concept
Project Ascension is an original multiplayer anime-inspired, first-person VR action RPG. Players explore a fantasy world, battle monsters, earn rewards, collect and upgrade eggs, level up, unlock perks, explore dungeons, defeat bosses, and eventually trade with other players.

The intended initial platform is browser-based WebXR on Meta Quest 3S, using PlayCanvas and JavaScript.

The human user is the game director. This document distinguishes confirmed foundations from proposed features that require approval.

## 2. Core pillars
1. **Exploration:** discover distinct areas, arenas, dungeons, secrets, and treasures.
2. **Action combat:** real-time first-person VR combat with responsive controller interaction.
3. **Two progression tracks:** character levels improve player power; egg rarity is a separate system.
4. **Rewards and discovery:** enemies can drop eggs and other rewards.
5. **Social play:** multiplayer rooms, parties, cooperative encounters, trading, and a player marketplace are long-term goals.
6. **Original identity:** all creative expression is original and not copied from existing anime or games.

## 3. Core gameplay loop
1. Enter the world.
2. Explore an area.
3. Encounter enemies.
4. Fight using available weapons and abilities.
5. Defeat enemies and receive rewards.
6. Potentially obtain an egg drop.
7. Manage or upgrade egg rarity through a separate system.
8. Gain experience and level up.
9. Improve power, perks, and damage.
10. Progress to harder areas and dungeons.
11. Defeat stronger enemies and bosses for rarer rewards.
12. Eventually trade eligible items with other players.

The prototype should demonstrate a small, complete version of this loop.

## 4. Egg system
### Confirmed
Eggs can drop from enemies. The seven rarity tiers, from lowest to highest, are:
1. Common
2. Rare
3. Super Rare
4. Epic
5. Mythic
6. Legendary
7. Galaxy

Players can increase egg rarity through an upgrade system. Rarity should influence value and potential.

### Undecided — director approval required
- What eggs contain or are used for.
- Whether eggs hatch, open, craft, equip, or serve another purpose.
- Upgrade costs, success rates, materials, failure behavior, and duplicate handling.
- Drop rates and rarity probabilities.
- Whether eggs are tradable.

Do not assume eggs hatch into pets or creatures. Implement rarity and inventory as modular data systems without locking in an unapproved egg purpose.

## 5. Player leveling
Leveling is separate from egg rarity.

Each level provides:
- More power.
- Additional or improved perks.
- Extra damage.

Exact experience curves, stat formulas, level cap, perk choices, and respec rules are undecided. Keep formulas configurable and avoid balancing around invented values.

## 6. Combat
The initial prototype requires a working basic real-time combat system designed for first-person VR.

Potential future elements (not all confirmed):
- Melee attacks.
- Special abilities and magic.
- Enemy attacks.
- Dodging and movement.
- Boss mechanics.
- Character-specific abilities.

Prototype scope is one basic weapon, one special ability, one monster, damage/health behavior, and a clear enemy-defeat/reward result. Controller mappings and comfort options must be tested on Quest 3S before being treated as final.

### Movement (approved by the director)
Gorilla-style arm movement only: players push off surfaces with their hands.
No thumbstick walking. Snap turning remains for turning in place.

## 7. World and content
Long-term world content may include:
- Multiple maps and arenas.
- Dungeons.
- Normal, rare, and elite monsters.
- Dungeon, world, and secret bosses.
- Key hunts, hidden treasures, and secret arenas.

Exploration should reward curiosity. The first prototype needs only a small test environment, not a full world map.

## 8. Characters
Players may eventually unlock and use different original characters or character types with distinct abilities and playstyles. Lightning warrior, ice mage, shadow assassin, and fire knight are illustrative examples only, not approved final classes or names.

## 9. Multiplayer and economy
Long-term goals:
- Multiplayer rooms and parties.
- Cooperative monster and boss fights.
- Trading eligible items.
- Player marketplace.

Trading and marketplace transactions must be validated by a trusted server. The initial economy is in-game only. Do not implement real-money purchases or client-authoritative transfers. Backend, persistence, room sizes, item eligibility, anti-duplication, and transaction rules require technical evaluation and director approval.

Multiplayer is not required for the first playable prototype.

## 10. Prototype 1 — first playable experience
### Required features
- First-person VR environment.
- Player movement.
- VR controller interaction.
- One basic weapon.
- One special ability.
- One monster.
- Real-time combat.
- Enemy defeat and reward.
- Egg drop.
- Egg inventory.
- Seven egg rarity tiers.
- Basic player leveling.

### Suggested milestone order
1. **Foundation:** load a PlayCanvas scene in a browser and establish a repeatable build/deploy path.
2. **VR player:** enter WebXR on Quest 3S, verify floor height, controller tracking, movement, and comfort.
3. **Combat:** implement one weapon, one ability, one monster, and enemy defeat.
4. **Rewards and progression:** implement experience, leveling, reward events, egg drops, rarity data, and inventory.
5. **Prototype integration:** connect the loop and test on Quest 3S.

Do not begin large maps, marketplace, broad multiplayer, transformations, or numerous bosses before the core prototype works.

## 11. Platform and performance
Target device: Meta Quest 3S using its browser and WebXR.

The Chromebook is the development computer. Use browser-based development and GitHub workflows; do not assume Unity Editor or a local Linux environment is available.

Performance targets, rendering budgets, comfort settings, and browser compatibility need to be measured on the actual headset. Desktop browser success does not prove Quest compatibility.

## 12. Originality and content boundaries
Create original characters, names, monsters, abilities, maps, story, art, music, and UI. Existing anime RPGs may inform broad genre conventions only. Do not reuse protected characters, logos, artwork, names, storylines, or distinctive designs.

## 13. Open design decisions
The following require director approval before implementation locks them in:
- The purpose and contents of eggs.
- Egg upgrade rules and probabilities.
- Level curve, stats, perks, and level cap.
- Weapon and ability control mappings.
- First character identity and visual direction.
- First monster design and behavior.
- First environment theme.
- Multiplayer backend and persistence strategy.
- Economy currencies, tradable items, and marketplace rules.
- Performance and comfort targets.

## 14. Design change policy
Agents may propose alternatives with trade-offs, but must not silently convert proposals into confirmed requirements. Record approved changes in this document and summarize them in the relevant pull request.
