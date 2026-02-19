import { Component } from "horizon/core";
import { NoesisGizmo } from "horizon/noesis";

// ============================================================================
// WEAPON TYPE ENUM
// ============================================================================

enum WeaponType {
    Axe = 0,
    BazookaGrey,
    BazookaRainbow,
    BazookaSmall,
    BazookaWeird,
    BazookaWhite,
    BazookaRegular,
    OrangeGun,
    HammerBasher,
    BlacksteelSword,
    EdgeSword,
    BubbleBazooka,
    Knife,
}

// ============================================================================
// ITEM RARITY ENUM
// ============================================================================

enum ItemRarity {
    Common = 0,
    Rare = 1,
    Epic = 2,
    Legendary = 3,
}

// ============================================================================
// INTERFACES
// ============================================================================

interface ItemData {
    iconId: WeaponType;
    rarity: ItemRarity;
    level: number;
}

interface ItemDisplay {
    rarityStars: readonly number[];
    rarityHexColor: string;
    iconAddress: string;
}

interface PlayerRanking {
    position: number;
    playerName: string;
    rating: string;
    hasReward: boolean;
    reward: ItemDisplay | null;
}

interface Leaderboard {
    playerRankings: readonly PlayerRanking[];
    currentPlayer: PlayerRanking | null;
}

// ============================================================================
// PLAYER ENTRY CLASS
// ============================================================================

class PlayerEntry {
    public name: string = "";
    public rating: number = 0;
}

// ============================================================================
// TAB NAVIGATION COMPONENT
// ============================================================================

class TabNavigation extends Component<typeof TabNavigation> {
    static propsDefinition = {};

    private readonly PLAYER_COUNT: number = 20;
    private readonly MIN_RATING: number = 0;
    private readonly MAX_RATING: number = 9999;

    private readonly iconPaths: Record<WeaponType, string> = {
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

    private readonly rarityColors: readonly string[] = ["#8cb3bf", "#009ea3", "#764dbd", "#ffb500"];

    private readonly leagueRewards: readonly ItemData[] = [
        { iconId: WeaponType.HammerBasher, rarity: ItemRarity.Epic, level: 2 },
        { iconId: WeaponType.BlacksteelSword, rarity: ItemRarity.Rare, level: 1 },
        { iconId: WeaponType.BazookaRegular, rarity: ItemRarity.Common, level: 0 }
    ];

    private readonly worldRewards: readonly ItemData[] = [
        { iconId: WeaponType.BazookaRainbow, rarity: ItemRarity.Legendary, level: 3 },
        { iconId: WeaponType.EdgeSword, rarity: ItemRarity.Epic, level: 2 },
        { iconId: WeaponType.OrangeGun, rarity: ItemRarity.Rare, level: 1 }
    ];

    private readonly friendRewards: readonly ItemData[] = [
        { iconId: WeaponType.BubbleBazooka, rarity: ItemRarity.Rare, level: 1 },
        { iconId: WeaponType.Knife, rarity: ItemRarity.Common, level: 0 },
        { iconId: WeaponType.Axe, rarity: ItemRarity.Common, level: 0 }
    ];

    private readonly names: readonly string[] = ["Shadow", "Storm", "Fire", "Ice", "Thunder", "Dark", "Light", "Mystic", "Warrior", "Dragon", "Knight", "Mage"];

    private currentLeagueLeaderboard: Leaderboard | null = null;
    private currentWorldLeaderboard: Leaderboard | null = null;
    private currentFriendLeaderboard: Leaderboard | null = null;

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

    private updateUI() {
        const noesisGizmo = this.entity.as(NoesisGizmo);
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

    private createRandomPlayer(): PlayerEntry {
        const entry = new PlayerEntry();
        entry.name = `${this.names[Math.floor(Math.random() * this.names.length)]}${this.names[Math.floor(Math.random() * this.names.length)]}`;
        entry.rating = Math.floor(Math.random() * 10000);
        return entry;
    }

    private createLeaderboard(playerEntry: PlayerEntry, rewards: readonly ItemData[]): Leaderboard {
        const playerEntries = Array.from({ length: this.PLAYER_COUNT - 1 }, () => this.createRandomPlayer());
        playerEntries.push(playerEntry);
        playerEntries.sort((a, b) => b.rating - a.rating);

        const playerRankings = playerEntries.map((entry, index) => {
            const playerModel: PlayerRanking = {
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

    private formatRating(value: number): string {
        return value.toString().padStart(4, '0');
    }

    private convertItemToDisplay(data: ItemData): ItemDisplay {
        return {
            iconAddress: this.iconPaths[data.iconId] ?? "",
            rarityHexColor: this.rarityColors[data.rarity] ?? "#FFFF00FF",
            rarityStars: new Array(data.level + 1).fill(0)
        };
    }
}

Component.register(TabNavigation);
