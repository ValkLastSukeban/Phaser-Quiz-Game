import { setupDevMainMapButton, setupDevRestartButton, setupDevSkipButton } from '../helpers/DevTools.js';
import mapConfig from '../json/mapConfig.json';
import licenseTerms from '../json/licenseTerms.json';
import { PlayerData } from '../managers/PlayerData.js';
import { ApiClient } from '../managers/ApiClient.js';
import { Bonobo } from '../components/Bonobo.js';
import { GlowButton } from '../components/GlowButton.js';
import { TextStyles } from '../helpers/TextStyle.js';

export class SailingShipScene extends Phaser.Scene {
    constructor() {
        super('SailingShipScene');
    }

    preload() {
        this.load.image('sceneBackground', 'assets/sprites/shipSailingBackground.webp');
        this.load.image('bonoboHoldingBanner', 'assets/sprites/bonoboHoldingBanner.webp');
        this.load.image('dialogueBalloon', 'assets/sprites/dialogueBalloon.webp');
        this.load.image('dialogueBalloonSmall', 'assets/sprites/dialogueBalloonSmall.webp');
        this.load.image('searchTreasureButton', 'assets/sprites/woodenArrow_2.webp');
        this.load.image('startAdventureArrow', 'assets/sprites/startAdventureArrow.webp');
        this.load.image('invisibleButton', 'assets/sprites/invisibleButton.webp');
    }

    create() {
        this.sceneWidth = this.scale.width;
        this.sceneHeight = this.scale.height;
        this.player = PlayerData.get();
        this.player.reset();
        this.api = new ApiClient();

        setupDevRestartButton(this);
        setupDevSkipButton(this, 'Pular para Quiz', () => {
            const quizFiles = mapConfig.islands.map(island => island.quizFile);
            const randomQuizFile = Phaser.Utils.Array.GetRandom(quizFiles);
            this.scene.start('QuizScene', { chosenIsland: randomQuizFile });
        });
        
        setupDevMainMapButton(this, 'Pular para Mapa', () => {
            this.scene.start('MainMapScene');
        });

        this.createBackground();
        this.createBonobo();
        this.createSearchTreasureButton();
        this.createInputTextBoxes();
        this.createScreenDarkness();
        this.createLicenseTerms();
        this.createStartAdventureButton();
    }

    createBackground() {
        const background = this.add.sprite(this.sceneWidth * 0.5, this.sceneHeight * 0.5, 'sceneBackground');
    }

    createBonobo() {
        this.bonobo = new Bonobo(this, this.sceneWidth * 0.3, this.sceneHeight * 0.825, {
            texture: 'bonoboHoldingBanner',
            balloonTexture: 'dialogueBalloon',
            balloonOffsetX: 0.4,
            balloonOffsetY: -0.75,
            textOffsetX: 0,
            textOffsetY: -0.125,
            textWordWrapWidth: 0.75,
            depth: 2
        });
        this.bonobo.addBalloonTextAnimation(
            'Eu sei onde fica um tesouro, quentinho, só esperando a gente pegar!',
            'É você quem vai me ajudar a navegar em busca do tesouro?',
            TextStyles.Names.DIALOGUE_BALLOON
        );
    }

    createSearchTreasureButton() {
        this.searchButton = new GlowButton(this, this.sceneWidth * 0.55, this.sceneHeight * 0.175, 'searchTreasureButton', {
            originY: 0
        });
        this.searchButton.addSwayAnimation();
        this.searchButton.onClick(() => {
            this.searchButton.stopAnimations();
            this.openLicenseTerms();
        });
    }

    createScreenDarkness() {
        this.screenDarkness = this.add.rectangle(0, 0, this.sceneWidth, this.sceneHeight, 0x000000, 0.5)
            .setVisible(false)
            .setAlpha(0)
            .setOrigin(0)
            .setDepth(1);
    }

    createInputTextBoxes() {
        const inputSpacing = this.sceneHeight * 0.01;
        const inputConfig = {
            type: 'text',
            fontSize: '64px',
            color: '#000000',
            backgroundColor: '#ffffff',
        };

        this.nameInput = this.add.rexInputText(
            this.sceneWidth * 0.5, this.sceneHeight * 0.05,
            this.sceneWidth * 0.8, this.sceneHeight * 0.05,
            { ...inputConfig, placeholder: 'Nome' }
        ).setVisible(false);

        this.emailInput = this.add.rexInputText(
            this.sceneWidth * 0.5, this.nameInput.y + this.nameInput.displayHeight + inputSpacing,
            this.sceneWidth * 0.8, this.sceneHeight * 0.05,
            { ...inputConfig, placeholder: 'E-mail' }
        ).setVisible(false);
    }

    validateInputs() {
        const nameValid = this.nameInput.text.trim().length >= 3;
        const emailValid = this.emailInput.text.length >= 7 && this.emailInput.text.includes('@');
        return nameValid && emailValid;
    }

    createLicenseTerms() {
        const panelWidth = this.sceneWidth * 0.85;
        const panelHeight = this.sceneHeight * 0.55;
        const panelX = this.sceneWidth * 0.5;
        const panelY = this.sceneHeight * 0.325;
        const panelDepth = 2;

        const licensePlaceholderText = `[b]${licenseTerms.title}[/b]\n\n${licenseTerms.paragraphs.join('\n\n')}`;

        const licensePanelBackground = this.rexUI.add.roundRectangle(0, 0, 2, 2, 20, 0xffffff);
        licensePanelBackground.setStrokeStyle(4, 0x000000);

        const licenseTextContent = this.rexUI.add.BBCodeText(0, 0, '', {
            fixedWidth: panelWidth - 80,
            fixedHeight: panelHeight - 80,
            fontSize: '36px',
            color: '#000000',
            wrap: { mode: 'word', width: panelWidth - 80 },
            maxLines: 0
        });

        const sliderTrack = this.rexUI.add.roundRectangle(0, 0, 20, 10, 10, 0xcccccc);
        const sliderThumb = this.rexUI.add.roundRectangle(0, 0, 0, 0, 13, 0x666666);

        this.licenseTextArea = this.rexUI.add.textArea({
            x: panelX,
            y: panelY,
            width: panelWidth,
            height: panelHeight,
            background: licensePanelBackground,
            text: licenseTextContent,
            slider: {
                track: sliderTrack,
                thumb: sliderThumb
            },
            mouseWheelScroller: {
                focus: false,
                speed: 0.3
            },
            space: {
                left: 30,
                right: 30,
                top: 30,
                bottom: 30,
                text: 20
            }
        }).layout();

        this.licenseTextArea.setDepth(panelDepth);
        this.licenseTextArea.setVisible(false);
        this.licenseTextArea.setText(licensePlaceholderText);

        this.acceptLicenseButton = new GlowButton(
            this,
            this.sceneWidth * 0.75,
            panelY + panelHeight * 0.5 + this.sceneHeight * 0.2,
            'startAdventureArrow',
            { depth: panelDepth }
        );
        this.acceptLicenseButton.addSlideAnimation(15);
        this.acceptLicenseButton.setVisible(false);

        this.acceptLicenseButton.onClick(() => {
            this.acceptLicenseTerms();
        });
    }

    openLicenseTerms() {
        this.tweens.add({
            targets: this.screenDarkness,
            alpha: 1,
            duration: 500,
            onStart: () => { this.screenDarkness.setVisible(true); },
            onComplete: () => {
                this.licenseTextArea.setVisible(true);
                this.acceptLicenseButton.setVisible(true);
                this.bonobo.stopBalloonTextAnimation();
                this.bonobo.setBalloonTexture('dialogueBalloonSmall', TextStyles.Names.DIALOGUE_BALLOON_SMALL);
                // this.bonobo.setBalloonPosition([this.sceneWidth * 0.13,-this.sceneHeight * 0.16]);
                this.bonobo.setBalloonText('Antes, leia os termos de licença e me diga se aceita!');
            }
        });
    }

    acceptLicenseTerms() {
        this.licenseTextArea.setVisible(false);
        this.acceptLicenseButton.setVisible(false);
        this.acceptLicenseButton.stopAnimations();
        this.showInputInfo();
    }

    showInputInfo() {
        this.nameInput.setVisible(true);
        this.emailInput.setVisible(true);
        this.bonobo.setBalloonTexture('dialogueBalloon', TextStyles.Names.DIALOGUE_BALLOON);
        this.bonobo.setBalloonText('Quem é você, papagaio? \n Insira seu nome e e-mail para partirmos em busca do tesouro!');
        this.startButton.setVisible(true);
    }

    createStartAdventureButton() {
        this.startButton = new GlowButton(this, this.sceneWidth * 0.7, this.sceneHeight * 0.8, 'startAdventureArrow', {
            depth: 2
        });
        this.startButton.addSlideAnimation(15);
        this.startButton.setVisible(false);

        this.startButton.onClick(() => {
            if (this.validateInputs()) {
                this.player.nome = this.nameInput.text.trim();
                this.player.email = this.emailInput.text.trim();
                this.player.startedAt = new Date().toISOString();

                this.api.saveScore(this.player).catch(() => {});
                this.scene.start('MainMapScene');
            } else {
                this.bonobo.animateBalloonBounce();
            }
        });
    }
}
