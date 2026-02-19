"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("horizon/core");
const noesis_1 = require("horizon/noesis");
// ============================================================================
// RANKINGS - ENUMS AND CONSTANTS
// ============================================================================
var ItemRarity;
(function (ItemRarity) {
    ItemRarity[ItemRarity["Common"] = 0] = "Common";
    ItemRarity[ItemRarity["Uncommon"] = 1] = "Uncommon";
    ItemRarity[ItemRarity["Rare"] = 2] = "Rare";
    ItemRarity[ItemRarity["Epic"] = 3] = "Epic";
    ItemRarity[ItemRarity["Legendary"] = 4] = "Legendary";
})(ItemRarity || (ItemRarity = {}));
// ============================================================================
// WEAPONS ENUM
// ============================================================================
var Weapons;
(function (Weapons) {
    Weapons[Weapons["Axe"] = 0] = "Axe";
    Weapons[Weapons["BazookaGrey"] = 1] = "BazookaGrey";
    Weapons[Weapons["BazookaRainbow"] = 2] = "BazookaRainbow";
    Weapons[Weapons["BazookaSmall"] = 3] = "BazookaSmall";
    Weapons[Weapons["BazookaWeird"] = 4] = "BazookaWeird";
    Weapons[Weapons["BazookaWhite"] = 5] = "BazookaWhite";
    Weapons[Weapons["BazookaRegular"] = 6] = "BazookaRegular";
    Weapons[Weapons["OrangeGun"] = 7] = "OrangeGun";
    Weapons[Weapons["HammerBasher"] = 8] = "HammerBasher";
    Weapons[Weapons["BlacksteelSword"] = 9] = "BlacksteelSword";
    Weapons[Weapons["EdgeSword"] = 10] = "EdgeSword";
    Weapons[Weapons["BubbleBazooka"] = 11] = "BubbleBazooka";
    Weapons[Weapons["Knife"] = 12] = "Knife";
})(Weapons || (Weapons = {}));
// ============================================================================
// RARITY CONFIGURATION
// ============================================================================
const RARITY_NAMES = {
    [ItemRarity.Common]: "COMMON",
    [ItemRarity.Uncommon]: "UNCOMMON",
    [ItemRarity.Rare]: "RARE",
    [ItemRarity.Epic]: "EPIC",
    [ItemRarity.Legendary]: "LEGENDARY"
};
// ============================================================================
// RANKINGS COMPONENT
// ============================================================================
class Rankings extends core_1.Component {
    constructor() {
        super(...arguments);
        this.PLAYER_COUNT = 20;
        this.REFRESH_INTERVAL_SECONDS = 5 * 60;
        this.MIN_SCORE = 0;
        this.MAX_SCORE = 999;
        this.currentBracketIndex = -1;
        this.currentLeaderboard = [];
        this.currentReward = null;
        this.timeRemainingFormatted = "";
        this.itemData = [
            { name: "Hammer Basher", icon: Weapons.HammerBasher, powerLevel: 95, accuracyLevel: 60, rarity: ItemRarity.Epic },
            { name: "Blacksteel Sword", icon: Weapons.BlacksteelSword, powerLevel: 85, accuracyLevel: 90, rarity: ItemRarity.Rare },
            { name: "Edge Sword", icon: Weapons.EdgeSword, powerLevel: 70, accuracyLevel: 88, rarity: ItemRarity.Uncommon },
            { name: "Bubble Bazooka", icon: Weapons.BubbleBazooka, powerLevel: 100, accuracyLevel: 50, rarity: ItemRarity.Legendary },
            { name: "Knife", icon: Weapons.Knife, powerLevel: 45, accuracyLevel: 80, rarity: ItemRarity.Common },
            { name: "Bazooka Grey", icon: Weapons.BazookaGrey, powerLevel: 88, accuracyLevel: 75, rarity: ItemRarity.Rare },
            { name: "Bazooka Rainbow", icon: Weapons.BazookaRainbow, powerLevel: 99, accuracyLevel: 85, rarity: ItemRarity.Legendary },
            { name: "Bazooka Small", icon: Weapons.BazookaSmall, powerLevel: 65, accuracyLevel: 70, rarity: ItemRarity.Common },
            { name: "Bazooka Weird", icon: Weapons.BazookaWeird, powerLevel: 90, accuracyLevel: 80, rarity: ItemRarity.Epic },
            { name: "Bazooka White", icon: Weapons.BazookaWhite, powerLevel: 75, accuracyLevel: 78, rarity: ItemRarity.Uncommon },
            { name: "Bazooka", icon: Weapons.BazookaRegular, powerLevel: 85, accuracyLevel: 82, rarity: ItemRarity.Rare },
            { name: "Orange Gun", icon: Weapons.OrangeGun, powerLevel: 80, accuracyLevel: 90, rarity: ItemRarity.Uncommon },
            { name: "Axe", icon: Weapons.Axe, powerLevel: 50, accuracyLevel: 65, rarity: ItemRarity.Common }
        ];
        this.RARITY_COLORS = {
            [ItemRarity.Common]: "#8cb3bf",
            [ItemRarity.Uncommon]: "#009ea3",
            [ItemRarity.Rare]: "#764dbd",
            [ItemRarity.Epic]: "#ffb500",
            [ItemRarity.Legendary]: "#ff6b00"
        };
        this.names = ["Shadow", "Storm", "Fire", "Ice", "Thunder", "Dark", "Light", "Mystic", "Warrior", "Dragon", "Knight", "Mage"];
    }
    // ========================================================================
    // LIFECYCLE METHODS
    // ========================================================================
    preStart() {
        this.connectLocalBroadcastEvent(core_1.World.onUpdate, (data) => this.update(data.deltaTime));
    }
    start() {
        const currentTimeSeconds = Date.now() / 1000;
        this.currentBracketIndex = Math.floor(currentTimeSeconds / this.REFRESH_INTERVAL_SECONDS);
        this.timeRemainingFormatted = this.formatTimeRemaining(currentTimeSeconds);
        this.generateLeaderboardData();
        this.updateUI();
    }
    // ========================================================================
    // UPDATE LOOP
    // ========================================================================
    update(_deltaTime) {
        const currentTimeSeconds = Date.now() / 1000;
        this.timeRemainingFormatted = this.formatTimeRemaining(currentTimeSeconds);
        const newBracketIndex = Math.floor(currentTimeSeconds / this.REFRESH_INTERVAL_SECONDS);
        if (newBracketIndex === this.currentBracketIndex) {
            this.updateUI();
            return;
        }
        this.currentBracketIndex = newBracketIndex;
        this.currentLeaderboard = this.generatePlayerEntries(this.PLAYER_COUNT);
        this.currentReward = this.selectCurrentRewardItem();
        this.updateUI();
    }
    // ========================================================================
    // UI UPDATE
    // ========================================================================
    updateUI() {
        const noesisGizmo = this.entity.as(noesis_1.NoesisGizmo);
        noesisGizmo.dataContext = {
            leaderboard: this.currentLeaderboard,
            reward: this.currentReward,
            remaining: this.timeRemainingFormatted
        };
    }
    // ========================================================================
    // LEADERBOARD GENERATION
    // ========================================================================
    generateLeaderboardData() {
        this.currentLeaderboard = this.generatePlayerEntries(this.PLAYER_COUNT);
        this.currentReward = this.selectCurrentRewardItem();
    }
    generateRandomUsername() {
        const firstIndex = Math.floor(Math.random() * this.names.length);
        let secondIndex = Math.floor(Math.random() * this.names.length);
        while (secondIndex === firstIndex && this.names.length > 1) {
            secondIndex = Math.floor(Math.random() * this.names.length);
        }
        return `${this.names[firstIndex]}${this.names[secondIndex]}`;
    }
    generatePlayerEntries(count) {
        const unsortedEntries = Array.from({ length: count }, () => ({
            name: this.generateRandomUsername(),
            score: Math.round((this.MAX_SCORE - this.MIN_SCORE) * Math.random() + this.MIN_SCORE)
        }));
        unsortedEntries.sort((left, right) => right.score - left.score);
        const scoreDigitCount = this.MAX_SCORE.toString().length;
        return unsortedEntries.map((entry, index) => ({
            position: index + 1,
            name: entry.name,
            score: entry.score.toString().padStart(scoreDigitCount, '0')
        }));
    }
    // ========================================================================
    // REWARD SELECTION
    // ========================================================================
    selectCurrentRewardItem() {
        if (this.itemData.length === 0) {
            return null;
        }
        const itemIndex = this.currentBracketIndex % this.itemData.length;
        return this.convertItemToViewModel(this.itemData[itemIndex]);
    }
    // ========================================================================
    // TIME FORMATTING
    // ========================================================================
    formatTimeRemaining(currentTimeSeconds) {
        const remainingSeconds = this.REFRESH_INTERVAL_SECONDS - (currentTimeSeconds % this.REFRESH_INTERVAL_SECONDS);
        const minutes = Math.floor(remainingSeconds / 60).toString().padStart(2, '0');
        const seconds = Math.floor(remainingSeconds % 60).toString().padStart(2, '0');
        return `${minutes}:${seconds}`;
    }
    // ========================================================================
    // DATA CONVERSION
    // ========================================================================
    convertItemToViewModel(data) {
        const starCount = data.rarity + 1;
        const stars = Array.from({ length: starCount }, () => 1);
        return {
            name: data.name,
            powerLevel: data.powerLevel.toString().padStart(3, '0'),
            accuracyLevel: data.accuracyLevel.toString().padStart(3, '0'),
            iconId: data.icon,
            rarity: RARITY_NAMES[data.rarity],
            rarityStars: stars,
            rarityHexColor: this.RARITY_COLORS[data.rarity] ?? "#ff00ff"
        };
    }
}
Rankings.propsDefinition = {};
core_1.Component.register(Rankings);
