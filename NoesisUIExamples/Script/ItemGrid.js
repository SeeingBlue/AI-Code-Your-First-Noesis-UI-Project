"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("horizon/core");
const noesis_1 = require("horizon/noesis");
var ItemRarity;
(function (ItemRarity) {
    ItemRarity[ItemRarity["Common"] = 0] = "Common";
    ItemRarity[ItemRarity["Rare"] = 1] = "Rare";
    ItemRarity[ItemRarity["Epic"] = 2] = "Epic";
    ItemRarity[ItemRarity["Legendary"] = 3] = "Legendary";
})(ItemRarity || (ItemRarity = {}));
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
/**
 * Paginated, sortable inventory grid for displaying weapon/item cards.
 * Shows 9 items per page (3x3 grid) with sorting by All, Level, or Rarity.
 */
class ItemGrid extends core_1.Component {
    constructor() {
        super(...arguments);
        this.ITEMS_PER_PAGE = 9;
        this.TOTAL_ITEMS = 17;
        this.RARITY_COLORS = {
            [ItemRarity.Common]: "#8cb3bf",
            [ItemRarity.Rare]: "#009ea3",
            [ItemRarity.Epic]: "#764dbd",
            [ItemRarity.Legendary]: "#ffb500"
        };
        this.currentPageStartIndex = 0;
        this.currentSortIndex = 0;
        this.allItems = [];
        this.displayedItems = [];
        this.eventHandlers = {
            pageNextEvent: () => this.pageForward(),
            pagePreviousEvent: () => this.pageBackward(),
            sortByAllCommand: () => this.handleSortByAll(),
            sortByLevelCommand: () => this.handleSortByLevel(),
            sortByRarityCommand: () => this.handleSortByRarity()
        };
    }
    start() {
        this.generateRandomItems();
        this.displayedItems = [...this.allItems];
        this.async.setTimeout(() => this.updateUI(), 500);
    }
    generateRandomItems() {
        // Enums create bidirectional mappings, so divide by 2 for actual count
        const iconCount = Object.keys(Weapons).length / 2;
        for (let i = 0; i < this.TOTAL_ITEMS; i++) {
            const randomRarity = Math.floor(Math.random() * 4);
            const randomLevel = Math.floor(Math.random() * 5) + 1;
            const randomIconId = Math.floor(Math.random() * iconCount);
            this.allItems.push(this.createItem(randomLevel, randomRarity, randomIconId));
        }
    }
    createItem(level, rarity, iconId) {
        return {
            level,
            rarity,
            rarityStars: new Array(rarity + 1).fill(1),
            rarityHexColor: this.RARITY_COLORS[rarity],
            iconId
        };
    }
    pageForward() {
        const nextPageStartIndex = this.currentPageStartIndex + this.ITEMS_PER_PAGE;
        if (nextPageStartIndex < this.displayedItems.length) {
            this.currentPageStartIndex = nextPageStartIndex;
            this.updateUI();
        }
    }
    pageBackward() {
        const previousPageStartIndex = this.currentPageStartIndex - this.ITEMS_PER_PAGE;
        if (previousPageStartIndex >= 0) {
            this.currentPageStartIndex = previousPageStartIndex;
            this.updateUI();
        }
    }
    updateUI() {
        const startIndex = this.currentPageStartIndex;
        const endIndex = startIndex + this.ITEMS_PER_PAGE;
        const dataContext = {
            itemList: this.displayedItems.slice(startIndex, endIndex),
            currentPageNumber: Math.floor(this.currentPageStartIndex / this.ITEMS_PER_PAGE) + 1,
            maxPageNumber: Math.ceil(this.displayedItems.length / this.ITEMS_PER_PAGE),
            sortIndex: this.currentSortIndex,
            events: this.eventHandlers
        };
        this.entity.as(noesis_1.NoesisGizmo).dataContext = dataContext;
    }
    handleSortByAll() {
        this.currentSortIndex = 0;
        this.displayedItems = [...this.allItems];
        this.resetToFirstPage();
    }
    handleSortByLevel() {
        this.currentSortIndex = 1;
        this.displayedItems = this.sortByLevel([...this.allItems]);
        this.resetToFirstPage();
    }
    handleSortByRarity() {
        this.currentSortIndex = 2;
        this.displayedItems = this.sortByRarity([...this.allItems]);
        this.resetToFirstPage();
    }
    resetToFirstPage() {
        this.currentPageStartIndex = 0;
        this.updateUI();
    }
    sortByLevel(items) {
        return items.sort((a, b) => {
            if (a.level !== b.level)
                return b.level - a.level;
            if (a.rarity !== b.rarity)
                return b.rarity - a.rarity;
            return a.iconId - b.iconId;
        });
    }
    sortByRarity(items) {
        return items.sort((a, b) => {
            if (a.rarity !== b.rarity)
                return b.rarity - a.rarity;
            if (a.level !== b.level)
                return b.level - a.level;
            return a.iconId - b.iconId;
        });
    }
}
ItemGrid.propsDefinition = {};
core_1.Component.register(ItemGrid);
