import {CodeBlockEvents, Component, NetworkEvent, Player, VoipSetting, VoipSettingValues} from 'horizon/core';
import { NoesisGizmo } from 'horizon/noesis';

type PlayerSummary = {
  id: number;
  name: string;
  voiceSetting: VoipSetting;
};

const AdminPanelPlayersUpdatedEvent = new NetworkEvent<{players: PlayerSummary[]}>('AdminPanelPlayersUpdatedEvent');
const AdminPanelVoiceControlRequestEvent = new NetworkEvent<{playerId: number; setting: VoipSetting}>('AdminPanelVoiceControlRequestEvent');

type PlayerListItemView = {
  id: number;
  name: string;
  position: string;
  events: {
    selectPlayerEvent: () => void;
  };
};

type SelectedPlayerView = {
  name: string;
  id: string;
  position: string;
  totalPlayers: string;
  isLocalPlayer: string;
  status: string;
  voiceSetting: string;
};

type AdminPanelEvents = {
  selectOverviewTab: () => void;
  selectVoiceTab: () => void;
  setVoiceDefault: () => void;
  setVoiceGlobal: () => void;
  setVoiceNearby: () => void;
  setVoiceExtended: () => void;
  setVoiceWhisper: () => void;
  setVoiceMute: () => void;
  setVoiceEnvironment: () => void;
};

type AdminPanelDataContext = {
  playerList: PlayerListItemView[];
  playerCountText: string;
  activeTab: string;
  overviewVisibility: string;
  voiceVisibility: string;
  voiceActionStatus: string;
  events: AdminPanelEvents;
  selectedPlayer: SelectedPlayerView;
};

/**
 * This is an example of a NoesisUI component that can be used in a world.
 * It's default execution mode is "Shared" which means it will be executed on the server and all of the clients.
 */
class AdminPanel extends Component<typeof AdminPanel> {
  private serverPlayers: PlayerSummary[] = [];
  private selectedPlayerId: number | null = null;
  private readonly playerVoiceSettings: Map<number, VoipSetting> = new Map<number, VoipSetting>();

  private readonly eventHandlers: AdminPanelEvents = {
    selectOverviewTab: () => this.setActiveTab('Overview'),
    selectVoiceTab: () => this.setActiveTab('Voice'),
    setVoiceDefault: () => this.requestVoiceSetting(VoipSettingValues.Default),
    setVoiceGlobal: () => this.requestVoiceSetting(VoipSettingValues.Global),
    setVoiceNearby: () => this.requestVoiceSetting(VoipSettingValues.Nearby),
    setVoiceExtended: () => this.requestVoiceSetting(VoipSettingValues.Extended),
    setVoiceWhisper: () => this.requestVoiceSetting(VoipSettingValues.Whisper),
    setVoiceMute: () => this.requestVoiceSetting(VoipSettingValues.Mute),
    setVoiceEnvironment: () => this.requestVoiceSetting(VoipSettingValues.Environment),
  };

  private readonly dataContext: AdminPanelDataContext = {
    playerList: [],
    playerCountText: '0 Players Online',
    activeTab: 'Overview',
    overviewVisibility: 'Visible',
    voiceVisibility: 'Collapsed',
    voiceActionStatus: 'Select a player to manage voice settings.',
    events: this.eventHandlers,
    selectedPlayer: {
      name: 'No player selected',
      id: '-',
      position: '-',
      totalPlayers: '0',
      isLocalPlayer: 'No',
      status: 'Waiting for players...',
      voiceSetting: 'Default'
    }
  };

  start() {
    const isServerHost = this.world.getLocalPlayer().id === this.world.getServerPlayer().id;
    if (isServerHost) {
      this.startServer();
    }

    this.startClient();
  }

  private startServer() {
    this.syncPlayersFromWorld();
    this.broadcastPlayers();

    this.connectNetworkEvent(this.world.getServerPlayer(), AdminPanelVoiceControlRequestEvent, data => {
      this.applyVoiceSettingOnServer(data.playerId, data.setting);
    });

    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnPlayerEnterWorld, (player: Player) => {
      console.log('AdminPanel: OnPlayerEnterWorld', player.name.get());
      this.syncPlayersFromWorld();
      this.broadcastPlayers();
    });

    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnPlayerExitWorld, (player: Player) => {
      console.log('AdminPanel: OnPlayerExitWorld', player.name.get());
      this.syncPlayersFromWorld();
      this.broadcastPlayers();
    });
  }

  private startClient() {
    this.entity.as(NoesisGizmo).dataContext = this.dataContext;

    this.connectNetworkBroadcastEvent(AdminPanelPlayersUpdatedEvent, data => {
      this.refreshClientPlayers(data.players);
    });
  }

  private syncPlayersFromWorld() {
    const worldPlayers = this.world.getPlayers();
    const activePlayerIds = new Set<number>(worldPlayers.map(player => player.id));
    this.playerVoiceSettings.forEach((_setting, playerId) => {
      if (!activePlayerIds.has(playerId)) {
        this.playerVoiceSettings.delete(playerId);
      }
    });

    this.serverPlayers = worldPlayers
      .map(player => ({
        id: player.id,
        name: player.name.get(),
        voiceSetting: this.playerVoiceSettings.get(player.id) ?? VoipSettingValues.Default,
      }))
      .sort((left, right) => left.name.localeCompare(right.name));
  }

  private broadcastPlayers() {
    this.sendNetworkBroadcastEvent(AdminPanelPlayersUpdatedEvent, {
      players: this.serverPlayers,
    });
  }

  private refreshClientPlayers(players: PlayerSummary[]) {
    this.dataContext.playerList = players.map((player, index) => ({
      id: player.id,
      name: player.name,
      position: (index + 1).toString(),
      events: {
        selectPlayerEvent: () => this.selectPlayer(player.id),
      },
    }));

    this.dataContext.playerCountText = `${players.length} Player${players.length === 1 ? '' : 's'} Online`;

    if (players.length === 0) {
      this.selectedPlayerId = null;
      this.dataContext.voiceActionStatus = 'Select a player to manage voice settings.';
      this.dataContext.selectedPlayer = {
        name: 'No players in world',
        id: '-',
        position: '-',
        totalPlayers: '0',
        isLocalPlayer: 'No',
        status: 'Waiting for players...',
        voiceSetting: 'Default'
      };
      return;
    }

    const matchingSelected = this.selectedPlayerId
      ? players.find(player => player.id === this.selectedPlayerId)
      : null;
    const selectedPlayer = matchingSelected ?? players[0];
    this.selectPlayer(selectedPlayer.id);
  }

  private selectPlayer(playerId: number) {
    this.selectedPlayerId = playerId;

    const selectedIndex = this.dataContext.playerList.findIndex(player => player.id === playerId);
    if (selectedIndex === -1) {
      return;
    }

    const selectedPlayer = this.dataContext.playerList[selectedIndex];
    const localPlayerId = this.world.getLocalPlayer().id;
    const playerSummary = this.serverPlayers.find(player => player.id === playerId);
    const voiceSetting = playerSummary?.voiceSetting ?? VoipSettingValues.Default;

    this.dataContext.selectedPlayer = {
      name: selectedPlayer.name,
      id: selectedPlayer.id.toString(),
      position: selectedPlayer.position,
      totalPlayers: this.dataContext.playerList.length.toString(),
      isLocalPlayer: selectedPlayer.id === localPlayerId ? 'Yes' : 'No',
      status: 'Online',
      voiceSetting,
    };

    this.dataContext.voiceActionStatus = `Current setting: ${voiceSetting}`;
  }

  private setActiveTab(tabName: 'Overview' | 'Voice') {
    this.dataContext.activeTab = tabName;
    this.dataContext.overviewVisibility = tabName === 'Overview' ? 'Visible' : 'Collapsed';
    this.dataContext.voiceVisibility = tabName === 'Voice' ? 'Visible' : 'Collapsed';
  }

  private requestVoiceSetting(setting: VoipSetting) {
    if (this.selectedPlayerId === null) {
      this.dataContext.voiceActionStatus = 'Select a player first.';
      return;
    }

    this.sendNetworkEvent(this.world.getServerPlayer(), AdminPanelVoiceControlRequestEvent, {
      playerId: this.selectedPlayerId,
      setting,
    });

    this.dataContext.voiceActionStatus = `Applying ${setting}...`;
  }

  private applyVoiceSettingOnServer(playerId: number, setting: VoipSetting) {
    const targetPlayer = this.world.getPlayers().find(player => player.id === playerId);
    if (!targetPlayer) {
      return;
    }

    targetPlayer.setVoipSetting(setting);
    this.playerVoiceSettings.set(playerId, setting);
    this.syncPlayersFromWorld();
    this.broadcastPlayers();
  }
}

Component.register(AdminPanel);
