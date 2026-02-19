"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("horizon/core");
const noesis_1 = require("horizon/noesis");
// ============================================================================
// WEAPON TYPE ENUM
// ============================================================================
var WeaponType;
(function (WeaponType) {
    WeaponType[WeaponType["Axe"] = 0] = "Axe";
    WeaponType[WeaponType["BazookaGrey"] = 1] = "BazookaGrey";
    WeaponType[WeaponType["BazookaRainbow"] = 2] = "BazookaRainbow";
    WeaponType[WeaponType["BazookaSmall"] = 3] = "BazookaSmall";
    WeaponType[WeaponType["BazookaWeird"] = 4] = "BazookaWeird";
    WeaponType[WeaponType["BazookaWhite"] = 5] = "BazookaWhite";
    WeaponType[WeaponType["BazookaRegular"] = 6] = "BazookaRegular";
    WeaponType[WeaponType["OrangeGun"] = 7] = "OrangeGun";
    WeaponType[WeaponType["HammerBasher"] = 8] = "HammerBasher";
    WeaponType[WeaponType["BlacksteelSword"] = 9] = "BlacksteelSword";
    WeaponType[WeaponType["EdgeSword"] = 10] = "EdgeSword";
    WeaponType[WeaponType["BubbleBazooka"] = 11] = "BubbleBazooka";
    WeaponType[WeaponType["Knife"] = 12] = "Knife";
})(WeaponType || (WeaponType = {}));
// ============================================================================
// ITEM RARITY ENUM
// ============================================================================
var ItemRarity;
(function (ItemRarity) {
    ItemRarity[ItemRarity["Common"] = 0] = "Common";
    ItemRarity[ItemRarity["Rare"] = 1] = "Rare";
    ItemRarity[ItemRarity["Epic"] = 2] = "Epic";
    ItemRarity[ItemRarity["Legendary"] = 3] = "Legendary";
})(ItemRarity || (ItemRarity = {}));
// ============================================================================
// PLAYER ENTRY CLASS
// ============================================================================
class PlayerEntry {
    constructor() {
        this.name = "";
        this.rating = 0;
    }
}
// ============================================================================
// TAB NAVIGATION COMPONENT
// ============================================================================
class TabNavigation extends core_1.Component {
    constructor() {
        super(...arguments);
        this.PLAYER_COUNT = 20;
        this.MIN_RATING = 0;
        this.MAX_RATING = 9999;
        this.iconPaths = {
            [WeaponType.Axe]: "gfx_weapon.png",
            [WeaponType.BazookaGrey]: "inv_bazooka_grey.png",
            [WeaponType.BazookaRainbow]: "inv_bazooka_rainbow.png",
            [WeaponType.BazookaSmall]: "inv_bazooka_small.png",
            [WeaponType.BazookaWeird]: "inv_bazooka_weird.png",
            [WeaponType.BazookaWhite]: "inv_bazooka_white.png",
            [WeaponType.BazookaRegular]: "inv_bazooka.png",
            [WeaponType.OrangeGun]: "orange_gun.png",
            [WeaponType.HammerBasher]: "weapon_hammer_basher.png",
            [WeaponType.BlacksteelSword]: "weapon_sword_blacksteel.png",
            [WeaponType.EdgeSword]: "weapon_sword_edge.png",
            [WeaponType.BubbleBazooka]: "weapon_thumbs_bubble.png",
            [WeaponType.Knife]: "weapon_thumbs_knife.png",
        };
        this.rarityColors = ["#8cb3bf", "#009ea3", "#764dbd", "#ffb500"];
        this.leagueRewards = [
            { iconId: WeaponType.HammerBasher, rarity: ItemRarity.Epic, level: 2 },
            { iconId: WeaponType.BlacksteelSword, rarity: ItemRarity.Rare, level: 1 },
            { iconId: WeaponType.BazookaRegular, rarity: ItemRarity.Common, level: 0 }
        ];
        this.worldRewards = [
            { iconId: WeaponType.BazookaRainbow, rarity: ItemRarity.Legendary, level: 3 },
            { iconId: WeaponType.EdgeSword, rarity: ItemRarity.Epic, level: 2 },
            { iconId: WeaponType.OrangeGun, rarity: ItemRarity.Rare, level: 1 }
        ];
        this.friendRewards = [
            { iconId: WeaponType.BubbleBazooka, rarity: ItemRarity.Rare, level: 1 },
            { iconId: WeaponType.Knife, rarity: ItemRarity.Common, level: 0 },
            { iconId: WeaponType.Axe, rarity: ItemRarity.Common, level: 0 }
        ];
        this.names = ["Shadow", "Storm", "Fire", "Ice", "Thunder", "Dark", "Light", "Mystic", "Warrior", "Dragon", "Knight", "Mage"];
        this.currentLeagueLeaderboard = null;
        this.currentWorldLeaderboard = null;
        this.currentFriendLeaderboard = null;
    }
    // ========================================================================
    // LIFECYCLE & UI METHODS
    // ========================================================================
    start() {
        const currentPlayer = this.createRandomPlayer();
        this.currentLeagueLeaderboard = this.createLeaderboard(currentPlayer, this.leagueRewards);
        this.currentWorldLeaderboard = this.createLeaderboard(currentPlayer, this.worldRewards);
        this.currentFriendLeaderboard = this.createLeaderboard(currentPlayer, this.friendRewards);
        this.updateUI();
    }
    updateUI() {
        const noesisGizmo = this.entity.as(noesis_1.NoesisGizmo);
        const dataContext = {
            leagueRankings: this.currentLeagueLeaderboard,
            worldRankings: this.currentWorldLeaderboard,
            friendRankings: this.currentFriendLeaderboard
        };
        noesisGizmo.dataContext = dataContext;
    }
    // ========================================================================
    // LEADERBOARD & PLAYER GENERATION
    // ========================================================================
    createRandomPlayer() {
        const entry = new PlayerEntry();
        entry.name = `${this.names[Math.floor(Math.random() * this.names.length)]}${this.names[Math.floor(Math.random() * this.names.length)]}`;
        entry.rating = Math.floor(Math.random() * 10000);
        return entry;
    }
    createLeaderboard(playerEntry, rewards) {
        const playerEntries = Array.from({ length: this.PLAYER_COUNT - 1 }, () => this.createRandomPlayer());
        playerEntries.push(playerEntry);
        playerEntries.sort((a, b) => b.rating - a.rating);
        const playerRankings = playerEntries.map((entry, index) => {
            const playerModel = {
                position: index + 1,
                playerName: entry.name,
                rating: this.formatRating(entry.rating),
                hasReward: index < rewards.length,
                reward: index < rewards.length ? this.convertItemToDisplay(rewards[index]) : null
            };
            return playerModel;
        });
        const currentPlayerScore = this.formatRating(playerEntry.rating);
        const currentPlayer = playerRankings.find(e => e.playerName === playerEntry.name && e.rating === currentPlayerScore) ?? null;
        return {
            playerRankings,
            currentPlayer
        };
    }
    // ========================================================================
    // DATA FORMATTING & CONVERSION
    // ========================================================================
    formatRating(value) {
        return value.toString().padStart(4, '0');
    }
    convertItemToDisplay(data) {
        return {
            iconAddress: this.iconPaths[data.iconId] ?? "",
            rarityHexColor: this.rarityColors[data.rarity] ?? "#FFFF00FF",
            rarityStars: new Array(data.level + 1).fill(0)
        };
    }
}
TabNavigation.propsDefinition = {};
core_1.Component.register(TabNavigation);
