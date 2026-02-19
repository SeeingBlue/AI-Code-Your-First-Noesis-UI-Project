import { Component, World } from "horizon/core";
import { NoesisGizmo } from "horizon/noesis";

interface GridItem {
    level: number;
    rarity: number;
    rarityStars: number[];
    rarityHexColor: string;
    iconId: Weapons;
}

enum ItemRarity {
    Common = 0,
    Rare = 1,
    Epic = 2,
    Legendary = 3
}

enum Weapons {
    Axe,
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
    Knife
}

/**
 * Paginated, sortable inventory grid for displaying weapon/item cards.
 * Shows 9 items per page (3x3 grid) with sorting by All, Level, or Rarity.
 */
class ItemGrid extends Component<typeof ItemGrid> {
    static propsDefinition = {};

    private readonly ITEMS_PER_PAGE = 9;
    private readonly TOTAL_ITEMS = 17;

    private readonly RARITY_COLORS: Record<ItemRarity, string> = {
        [ItemRarity.Common]: "#8cb3bf",
        [ItemRarity.Rare]: "#009ea3",
        [ItemRarity.Epic]: "#764dbd",
        [ItemRarity.Legendary]: "#ffb500"
    };

    private currentPageStartIndex = 0;
    private currentSortIndex = 0;
    private allItems: GridItem[] = [];
    private displayedItems: GridItem[] = [];

    private readonly eventHandlers = {
        pageNextEvent: () => this.pageForward(),
        pagePreviousEvent: () => this.pageBackward(),
        sortByAllCommand: () => this.handleSortByAll(),
        sortByLevelCommand: () => this.handleSortByLevel(),
        sortByRarityCommand: () => this.handleSortByRarity()
    };

    start() {
        this.generateRandomItems();
        this.displayedItems = [...this.allItems];
        this.async.setTimeout(() => this.updateUI(), 500);
    }

    private generateRandomItems() {
        // Enums create bidirectional mappings, so divide by 2 for actual count
        const iconCount = Object.keys(Weapons).length / 2;

        for (let i = 0; i < this.TOTAL_ITEMS; i++) {
            const randomRarity = Math.floor(Math.random() * 4) as ItemRarity;
            const randomLevel = Math.floor(Math.random() * 5) + 1;
            const randomIconId = Math.floor(Math.random() * iconCount) as Weapons;

            this.allItems.push(this.createItem(randomLevel, randomRarity, randomIconId));
        }
    }

    private createItem(level: number, rarity: ItemRarity, iconId: Weapons): GridItem {
        return {
            level,
            rarity,
            rarityStars: new Array(rarity + 1).fill(1), // UI iterates this array to render stars
            rarityHexColor: this.RARITY_COLORS[rarity],
            iconId
        };
    }

    public pageForward() {
        const nextPageStartIndex = this.currentPageStartIndex + this.ITEMS_PER_PAGE;

        if (nextPageStartIndex < this.displayedItems.length) {
            this.currentPageStartIndex = nextPageStartIndex;
            this.updateUI();
        }
    }

    public pageBackward() {
        const previousPageStartIndex = this.currentPageStartIndex - this.ITEMS_PER_PAGE;

        if (previousPageStartIndex >= 0) {
            this.currentPageStartIndex = previousPageStartIndex;
            this.updateUI();
        }
    }

    private updateUI() {
        const startIndex = this.currentPageStartIndex;
        const endIndex = startIndex + this.ITEMS_PER_PAGE;

        const dataContext = {
            itemList: this.displayedItems.slice(startIndex, endIndex),
            currentPageNumber: Math.floor(this.currentPageStartIndex / this.ITEMS_PER_PAGE) + 1,
            maxPageNumber: Math.ceil(this.displayedItems.length / this.ITEMS_PER_PAGE),
            sortIndex: this.currentSortIndex,
            events: this.eventHandlers
        };

        this.entity.as(NoesisGizmo).dataContext = dataContext;
    }

    private handleSortByAll() {
        this.currentSortIndex = 0;
        this.displayedItems = [...this.allItems];
        this.resetToFirstPage();
    }

    private handleSortByLevel() {
        this.currentSortIndex = 1;
        this.displayedItems = this.sortByLevel([...this.allItems]);
        this.resetToFirstPage();
    }

    private handleSortByRarity() {
        this.currentSortIndex = 2;
        this.displayedItems = this.sortByRarity([...this.allItems]);
        this.resetToFirstPage();
    }

    private resetToFirstPage() {
        this.currentPageStartIndex = 0;
        this.updateUI();
    }

    private sortByLevel(items: GridItem[]): GridItem[] {
        return items.sort((a, b) => {
            if (a.level !== b.level) return b.level - a.level;
            if (a.rarity !== b.rarity) return b.rarity - a.rarity;
            return a.iconId - b.iconId;
        });
    }

    private sortByRarity(items: GridItem[]): GridItem[] {
        return items.sort((a, b) => {
            if (a.rarity !== b.rarity) return b.rarity - a.rarity;
            if (a.level !== b.level) return b.level - a.level;
            return a.iconId - b.iconId;
        });
    }
}

Component.register(ItemGrid);
