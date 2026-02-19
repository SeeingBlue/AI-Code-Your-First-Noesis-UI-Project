import { Component, PropTypes } from "horizon/core";
import { NoesisGizmo } from "horizon/noesis";

// ============================================================================
// ENUM DEFINITIONS
// ============================================================================

enum ItemRarity {
    Common = 0,
    Uncommon = 1,
    Rare = 2,
    Epic = 3,
    Legendary = 4
}

enum QuestAssetResource {
    IronSword = 0,
    BlacksteelSword = 1,
    Hammer = 2,
    Axe = 3,
    Mail = 4,
    Coin = 5,
}

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

type Quest = {
    id: string;
    name: string;
    reward: {
        name: string;
        icon: QuestAssetResource;
        rarity: ItemRarity;
    } | null;
    requirements: string[];
};

type QuestViewModel = Omit<Quest, "requirements" | "reward"> & {
    reward: {
        name: string;
        icon: QuestAssetResource;
        iconId: QuestAssetResource;
        iconAddress: string;
        rarity: string;
        rarityStars: number[];
        rarityHexColor: string;
    } | null;
    requirements: Array<{
        id: string;
        description: string;
        isCompleted: string;
        events: {
            questTrackerRequirementStateChangedEvent: () => void;
        };
    }>;
    events: {
        questTrackerQuestSelectedEvent: () => void;
    };
};

// ============================================================================
// CONFIGURATION
// ============================================================================

const ASSET_PATHS: Record<QuestAssetResource, string> = {
    [QuestAssetResource.IronSword]: "weapon_sword_edge.png",
    [QuestAssetResource.BlacksteelSword]: "weapon_sword_blacksteel.png",
    [QuestAssetResource.Hammer]: "weapon_hammer_basher.png",
    [QuestAssetResource.Axe]: "gfx_weapon.png",
    [QuestAssetResource.Mail]: "mail.png",
    [QuestAssetResource.Coin]: "Coin.png",
};

const RARITY_COLORS: Record<ItemRarity, string> = {
    [ItemRarity.Common]: "#8cb3bf",
    [ItemRarity.Uncommon]: "#009ea3",
    [ItemRarity.Rare]: "#764dbd",
    [ItemRarity.Epic]: "#ffb500",
    [ItemRarity.Legendary]: "#ff6b00",
};

const RARITY_NAMES = ["COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY"];

// ============================================================================
// QUEST DATA
// ============================================================================

const QUEST_DATA: Quest[] = [
    {
        id: "quest_001",
        name: "The First Blade",
        reward: {
            name: "Iron Sword",
            icon: QuestAssetResource.IronSword,
            rarity: ItemRarity.Common
        },
        requirements: [
            "Find the Blacksmith",
            "Gather 10 Iron Ore"
        ]
    },
    {
        id: "quest_002",
        name: "Legendary Weapon",
        reward: {
            name: "Blacksteel Sword",
            icon: QuestAssetResource.BlacksteelSword,
            rarity: ItemRarity.Epic
        },
        requirements: [
            "Defeat 5 Dark Knights",
            "Find Blacksteel Ore",
            "Visit the Ancient Forge"
        ]
    },
    {
        id: "quest_003",
        name: "Tool of Destruction",
        reward: {
            name: "Mighty Hammer",
            icon: QuestAssetResource.Hammer,
            rarity: ItemRarity.Rare
        },
        requirements: [
            "Collect 15 Stone Blocks",
            "Complete Combat Training"
        ]
    }
];

// ============================================================================
// QUEST TRACKER COMPONENT
// ============================================================================

class QuestTracker extends Component<typeof QuestTracker> {
    static propsDefinition = {
        // TODO: Use JSON instead of hardcoded data
        QuestData: { type: PropTypes.Asset },
    };

    private quests: Quest[] = [];
    private progress: Map<string, Set<number>> = new Map();
    private activeQuestId: string | null = null;
    private requirementEventHandlers: Map<string, () => void> = new Map();
    private questEventHandlers: Map<string, () => void> = new Map();

    // ========================================================================
    // LIFECYCLE
    // ========================================================================

    start() {
        this.quests = QUEST_DATA;
        this.activeQuestId = this.quests[0]?.id || null;

        this.initializeEventHandlers();
        this.updateUI();
    }

    private initializeEventHandlers(): void {
        this.quests.forEach(quest => {
            const questHandlerKey = quest.id;
            this.questEventHandlers.set(questHandlerKey, () => this.onQuestSelected(quest.id));

            quest.requirements.forEach((_, index) => {
                const reqHandlerKey = `${quest.id}_${index}`;
                this.requirementEventHandlers.set(reqHandlerKey, () => this.onRequirementToggled(quest.id, index));
            });
        });
    }

    // ========================================================================
    // STATE MANAGEMENT
    // ========================================================================

    private isRequirementCompleted(questId: string, reqIndex: number): boolean {
        return this.progress.get(questId)?.has(reqIndex) ?? false;
    }

    private isQuestCompleted(questId: string): boolean {
        const quest = this.quests.find(q => q.id === questId);
        if (!quest) return false;

        const completedCount = this.progress.get(questId)?.size ?? 0;
        return completedCount === quest.requirements.length;
    }

    private toggleRequirement(questId: string, reqIndex: number): void {
        const completed = this.progress.get(questId) || new Set<number>();

        if (completed.has(reqIndex)) {
            completed.delete(reqIndex);
        } else {
            completed.add(reqIndex);
        }

        this.progress.set(questId, completed);
    }

    // ========================================================================
    // EVENT HANDLERS
    // ========================================================================

    private onQuestSelected(questId: string): void {
        this.activeQuestId = questId;
        this.updateUI();
    }

    private onRequirementToggled(questId: string, reqIndex: number): void {
        this.toggleRequirement(questId, reqIndex);
        this.updateUI();
    }

    // ========================================================================
    // VIEW MODEL CONVERSION
    // ========================================================================

    private transformReward(reward: Quest["reward"]): QuestViewModel["reward"] {
        if (!reward) return null;

        return {
            name: reward.name,
            icon: reward.icon,
            iconId: reward.icon,
            iconAddress: `CustomUI/TutorialResources/${ASSET_PATHS[reward.icon]}`,
            rarity: RARITY_NAMES[reward.rarity] ?? "COMMON",
            rarityStars: Array.from({ length: reward.rarity + 1 }, () => 1),
            rarityHexColor: RARITY_COLORS[reward.rarity] ?? RARITY_COLORS[ItemRarity.Common]
        };
    }

    private transformRequirement(questId: string, description: string, index: number) {
        const handler = this.requirementEventHandlers.get(`${questId}_${index}`);
        if (!handler) throw new Error(`No handler found for requirement: ${questId}_${index}`);

        return {
            id: `${questId}_req_${index}`,
            description,
            isCompleted: this.isRequirementCompleted(questId, index) ? "True" : "False",
            events: { questTrackerRequirementStateChangedEvent: handler }
        };
    }

    private getQuestEventHandler(questId: string) {
        const handler = this.questEventHandlers.get(questId);
        if (!handler) throw new Error(`No handler found for quest: ${questId}`);
        return handler;
    }

    private toViewModel(quest: Quest): QuestViewModel {
        return {
            ...quest,
            reward: this.transformReward(quest.reward),
            requirements: quest.requirements.map((desc, i) => this.transformRequirement(quest.id, desc, i)),
            events: { questTrackerQuestSelectedEvent: this.getQuestEventHandler(quest.id) }
        };
    }

    // ========================================================================
    // UI UPDATE
    // ========================================================================

    private updateUI(): void {
        const allViewModels = this.quests.map(q => this.toViewModel(q));

        const dataContext = {
            inProgressQuests: allViewModels.filter(q => !this.isQuestCompleted(q.id)),
            completedQuests: allViewModels.filter(q => this.isQuestCompleted(q.id)),
            activePreview: allViewModels.find(q => q.id === this.activeQuestId) || allViewModels[0] || null
        };

        this.entity.as(NoesisGizmo).dataContext = dataContext;
    }
}

// ============================================================================
// COMPONENT REGISTRATION
// ============================================================================

Component.register(QuestTracker);
