import Phaser from "phaser";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload() {
    // Touch controls (mobile-controls / Style H)
    this.load.svg("ui_left", "assets/raw/mobile-controls/Vector/Style H/direction_left.svg");
    this.load.svg("ui_right", "assets/raw/mobile-controls/Vector/Style H/direction_right.svg");
    this.load.svg("ui_jump", "assets/raw/mobile-controls/Vector/Style H/button_circle.svg");
    this.load.svg("ui_interact", "assets/raw/mobile-controls/Vector/Style H/button_square.svg");

    // Player (new-platformer-pack / yellow)
    this.load.svg("player_yellow_idle", "assets/raw/new-platformer-pack/Vector/Characters/character_yellow_idle.svg");
    this.load.svg("player_yellow_front", "assets/raw/new-platformer-pack/Vector/Characters/character_yellow_front.svg");
    this.load.svg("player_yellow_walk_a", "assets/raw/new-platformer-pack/Vector/Characters/character_yellow_walk_a.svg");
    this.load.svg("player_yellow_walk_b", "assets/raw/new-platformer-pack/Vector/Characters/character_yellow_walk_b.svg");
    this.load.svg("player_yellow_jump", "assets/raw/new-platformer-pack/Vector/Characters/character_yellow_jump.svg");
    this.load.svg("player_yellow_duck", "assets/raw/new-platformer-pack/Vector/Characters/character_yellow_duck.svg");
    this.load.svg("player_yellow_hit", "assets/raw/new-platformer-pack/Vector/Characters/character_yellow_hit.svg");
    this.load.svg("player_yellow_climb_a", "assets/raw/new-platformer-pack/Vector/Characters/character_yellow_climb_a.svg");
    this.load.svg("player_yellow_climb_b", "assets/raw/new-platformer-pack/Vector/Characters/character_yellow_climb_b.svg");

    // Terrain (new-platformer-pack / grass)
    this.load.svg("tile_grass_block", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_block.svg");
    this.load.svg("tile_grass_block_top", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_block_top.svg");
    this.load.svg("tile_grass_block_top_left", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_block_top_left.svg");
    this.load.svg("tile_grass_block_top_right", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_block_top_right.svg");
    this.load.svg("tile_grass_block_left", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_block_left.svg");
    this.load.svg("tile_grass_block_right", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_block_right.svg");
    this.load.svg("tile_grass_block_center", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_block_center.svg");
    this.load.svg("tile_grass_block_bottom", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_block_bottom.svg");
    this.load.svg("tile_grass_block_bottom_left", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_block_bottom_left.svg");
    this.load.svg("tile_grass_block_bottom_right", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_block_bottom_right.svg");
    this.load.svg("tile_grass_horizontal_left", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_horizontal_left.svg");
    this.load.svg("tile_grass_horizontal_middle", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_horizontal_middle.svg");
    this.load.svg("tile_grass_horizontal_right", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_horizontal_right.svg");
    this.load.svg(
      "tile_grass_horizontal_overhang_left",
      "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_horizontal_overhang_left.svg"
    );
    this.load.svg(
      "tile_grass_horizontal_overhang_right",
      "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_horizontal_overhang_right.svg"
    );
    this.load.svg("tile_grass_vertical_top", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_vertical_top.svg");
    this.load.svg(
      "tile_grass_vertical_middle",
      "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_vertical_middle.svg"
    );
    this.load.svg(
      "tile_grass_vertical_bottom",
      "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_vertical_bottom.svg"
    );
    this.load.svg("tile_grass_ramp_short_a", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_ramp_short_a.svg");
    this.load.svg("tile_grass_ramp_short_b", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_ramp_short_b.svg");
    this.load.svg("tile_grass_ramp_long_a", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_ramp_long_a.svg");
    this.load.svg("tile_grass_ramp_long_b", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_ramp_long_b.svg");
    this.load.svg("tile_grass_ramp_long_c", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_ramp_long_c.svg");

    // Clouds / background pieces (grass theme)
    this.load.svg("tile_grass_cloud", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_cloud.svg");
    this.load.svg("tile_grass_cloud_left", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_cloud_left.svg");
    this.load.svg("tile_grass_cloud_middle", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_cloud_middle.svg");
    this.load.svg("tile_grass_cloud_right", "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_cloud_right.svg");
    this.load.svg(
      "tile_grass_cloud_background",
      "assets/raw/new-platformer-pack/Vector/Tiles/terrain_grass_cloud_background.svg"
    );

    // Node / collectibles (placeholders -> SVG)
    this.load.svg("node_icon", "assets/raw/new-platformer-pack/Vector/Tiles/gem_yellow.svg");
    this.load.svg("collectible_fragment", "assets/raw/new-platformer-pack/Vector/Tiles/block_coin.svg");
  }

  create() {
    this.scene.start("WorldScene");
  }
}

