import Phaser from 'phaser';
import { SailingShipScene } from './scenes/SailingShipScene.js';
import { MainMapScene } from './scenes/MainMapScene.js';
import { QuizScene } from './scenes/QuizScene.js';
import { TreasureScene } from './scenes/TreasureScene.js';
import BBCodeTextPlugin from 'phaser3-rex-plugins/plugins/bbcodetext-plugin.js';
import InputTextPlugin from 'phaser3-rex-plugins/plugins/inputtext-plugin.js';
import RexUIPlugin from 'phaser3-rex-plugins/templates/ui/ui-plugin.js';

const config = {
    type: Phaser.AUTO,
    title: 'Unibgr',
    description: 'Jogos educativos UniBGR',
    parent: 'game-container',
    width: 1080,
    height: 1920,
    backgroundColor: '#000000',
    pixelArt: false,
    scene: [
        SailingShipScene,
        MainMapScene,
        QuizScene,
        TreasureScene
    ],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    input: {
        windowEvents: false
    },
    plugins: {
        global: [
            {
                key: 'rexBBCodeTextPlugin',
                plugin: BBCodeTextPlugin,
                start: true
            },
            {
                key: 'rexInputTextPlugin',
                plugin: InputTextPlugin,
                start: true
            }
        ],
        scene: [
            {
                key: 'rexUI',
                plugin: RexUIPlugin,
                mapping: 'rexUI'
            }
        ]
    },
    dom: {
        createContainer: true
    }
};

new Phaser.Game(config);
