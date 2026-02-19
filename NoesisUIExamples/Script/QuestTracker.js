"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("horizon/core");
const noesis_1 = require("horizon/noesis");
// ============================================================================
// ENUM DEFINITIONS
// ============================================================================
var ItemRarity;
(function (ItemRarity) {
    ItemRarity[ItemRarity["Common"] = 0] = "Common";
    ItemRarity[ItemRarity["Uncommon"] = 1] = "Uncommon";
    ItemRarity[ItemRarity["Rare"] = 2] = "Rare";
    ItemRarity[ItemRarity["Epic"] = 3] = "Epic";
    ItemRarity[ItemRarity["Legendary"] = 4] = "Legendary";
})(ItemRarity || (ItemRarity = {}));
var QuestAssetResource;
(function (QuestAssetResource) {
    QuestAssetResource[QuestAssetResource["IronSword"] = 0] = "IronSword";
    QuestAssetResource[QuestAssetResource["BlacksteelSword"] = 1] = "BlacksteelSword";
    QuestAssetResource[QuestAssetResource["Hammer"] = 2] = "Hammer";
    QuestAssetResource[QuestAssetResource["Axe"] = 3] = "Axe";
    QuestAssetResource[QuestAssetResource["Mail"] = 4] = "Mail";
    QuestAssetResource[QuestAssetResource["Coin"] = 5] = "Coin";
})(QuestAssetResource || (QuestAssetResource = {}));
// ============================================================================
// CONFIGURATION
// ============================================================================
const ASSET_PATHS = {
    [QuestAssetResource.IronSword]: "weapon_sword_edge.png",
    [QuestAssetResource.BlacksteelSword]: "weapon_sword_blacksteel.png",
    [QuestAssetResource.Hammer]: "weapon_hammer_basher.png",
    [QuestAssetResource.Axe]: "gfx_weapon.png",
    [QuestAssetResource.Mail]: "mail.png",
    [QuestAssetResource.Coin]: "Coin.png",
};
const RARITY_COLORS = {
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
const QUEST_DATA = [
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
class QuestTracker extends core_1.Component {
    constructor() {
        super(...arguments);
        this.quests = [];
        this.progress = new Map();
        this.activeQuestId = null;
        this.requirementEventHandlers = new Map();
        this.questEventHandlers = new Map();
    }
    // ========================================================================
    // LIFECYCLE
    // ========================================================================
    start() {
        this.quests = QUEST_DATA;
        this.activeQuestId = this.quests[0]?.id || null;
        this.initializeEventHandlers();
        this.updateUI();
    }
    initializeEventHandlers() {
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
    isRequirementCompleted(questId, reqIndex) {
        return this.progress.get(questId)?.has(reqIndex) ?? false;
    }
    isQuestCompleted(questId) {
        const quest = this.quests.find(q => q.id === questId);
        if (!quest)
            return false;
        const completedCount = this.progress.get(questId)?.size ?? 0;
        return completedCount === quest.requirements.length;
    }
    toggleRequirement(questId, reqIndex) {
        const completed = this.progress.get(questId) || new Set();
        if (completed.has(reqIndex)) {
            completed.delete(reqIndex);
        }
        else {
            completed.add(reqIndex);
        }
        this.progress.set(questId, completed);
    }
    // ========================================================================
    // EVENT HANDLERS
    // ========================================================================
    onQuestSelected(questId) {
        this.activeQuestId = questId;
        this.updateUI();
    }
    onRequirementToggled(questId, reqIndex) {
        this.toggleRequirement(questId, reqIndex);
        this.updateUI();
    }
    // ========================================================================
    // VIEW MODEL CONVERSION
    // ========================================================================
    transformReward(reward) {
        if (!reward)
            return null;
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
    transformRequirement(questId, description, index) {
        const handler = this.requirementEventHandlers.get(`${questId}_${index}`);
        if (!handler)
            throw new Error(`No handler found for requirement: ${questId}_${index}`);
        return {
            id: `${questId}_req_${index}`,
            description,
            isCompleted: this.isRequirementCompleted(questId, index) ? "True" : "False",
            events: { questTrackerRequirementStateChangedEvent: handler }
        };
    }
    getQuestEventHandler(questId) {
        const handler = this.questEventHandlers.get(questId);
        if (!handler)
            throw new Error(`No handler found for quest: ${questId}`);
        return handler;
    }
    toViewModel(quest) {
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
    updateUI() {
        const allViewModels = this.quests.map(q => this.toViewModel(q));
        const dataContext = {
            inProgressQuests: allViewModels.filter(q => !this.isQuestCompleted(q.id)),
            completedQuests: allViewModels.filter(q => this.isQuestCompleted(q.id)),
            activePreview: allViewModels.find(q => q.id === this.activeQuestId) || allViewModels[0] || null
        };
        this.entity.as(noesis_1.NoesisGizmo).dataContext = dataContext;
    }
}
QuestTracker.propsDefinition = {
    // TODO: Use JSON instead of hardcoded data
    QuestData: { type: core_1.PropTypes.Asset },
};
// ============================================================================
// COMPONENT REGISTRATION
// ============================================================================
core_1.Component.register(QuestTracker);
