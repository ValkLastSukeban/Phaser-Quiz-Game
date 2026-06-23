import mapConfig from '../json/mapConfig.json';
import { setupDevRestartButton } from '../helpers/DevTools.js';
import { Bonobo } from '../components/Bonobo.js';
import { TextStyles } from '../helpers/TextStyle.js';


export class MainMapScene extends Phaser.Scene {
    constructor() {
        super('MainMapScene');
    }

    preload() {
        this.load.image('oceanBackground', `../assets/sprites/${mapConfig.oceanBackground}.webp`);
        this.load.spritesheet('playerShip', '../assets/sprites/shipSpritesheet.webp', { frameWidth: 176, frameHeight: 160 });
        this.load.image('bonoboSpyglass', '../assets/sprites/bonoboSpyglass.webp');
        this.load.image('bonoboDialogueBalloonSmall', '../assets/sprites/dialogueBalloonSmall.webp');

        mapConfig.islands.forEach(island => {
            this.load.image(island.spriteKey, `../assets/sprites/${island.spriteKey}.webp`);
        });
    }

    create() {
        this.sceneWidth = this.scale.width;
        this.sceneHeight = this.scale.height;
        this.isPlayerShipMoving = false;

        setupDevRestartButton(this);
        this.screenFadeIn();
        this.setupOceanBackground();
        this.setupIslands();
        this.createPlayerShip();
        this.setupBonobo();
    }

    screenFadeIn() {
        this.cameras.main.fadeIn(1000);
    }

    setupOceanBackground() {
        const background = this.add.sprite(this.sceneWidth * 0.5, this.sceneHeight * 0.5, 'oceanBackground');
        const scaleX = this.sceneWidth / background.width;
        const scaleY = this.sceneHeight / background.height;
        background.setScale(Math.max(scaleX, scaleY));
    }

    setupIslands() {
        const islands = mapConfig.islands;
        const islandPositions = this.getAllGridCells();
        const referenceColumnCount = 2;
        const referenceRowCount = 2;
        const columnScaleFactor = referenceColumnCount / mapConfig.islandLayout.columns;
        const rowScaleFactor = referenceRowCount / mapConfig.islandLayout.rows;
        const islandScale = mapConfig.islandLayout.baseScale * Math.min(columnScaleFactor, rowScaleFactor);

        const islandSprites = islands.map((islandConfig, index) => {
            const islandPosition = islandPositions[index];
            const islandSprite = this.add.sprite(islandPosition.x, islandPosition.y, islandConfig.spriteKey);
            islandSprite.setFlipX(Phaser.Math.Between(0, 1) === 1);
            islandSprite.setScale(islandScale);
            islandSprite.setInteractive(this.input.makePixelPerfect());
            islandSprite.on('pointerup', () => this.moveShipToIsland(islandConfig, islandPosition));

            this.createIslandNameText(islandConfig.name, islandPosition.x, islandPosition.y - islandSprite.displayHeight * 0.43, islandScale);

            return islandSprite;
        });

        const islandGlowEffects = islandSprites.map(sprite =>
            sprite.postFX.addGlow(0xffffff, 1, 0, false)
        );



        this.tweens.add({
            targets: islandGlowEffects,
            outerStrength: 2.5,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

    }

    createIslandNameText(islandName, islandPositionX, islandPositionY, islandScale) {
        const islandNameText = this.add.text(islandPositionX, islandPositionY, islandName, TextStyles.getConfig(TextStyles.Names.ISLAND_NAME));
        islandNameText.setOrigin(0.5, 0.5);
        islandNameText.setScale(islandScale);
    };

    getAllGridCells() {
        const layout = mapConfig.islandLayout;
        const columns = layout.columns;
        const rows = layout.rows;

        const areaLeft = this.sceneWidth * layout.marginX;
        const areaRight = this.sceneWidth * (1 - layout.marginX);
        const areaTop = this.sceneHeight * layout.marginTop;
        const areaBottom = this.sceneHeight * (1 - layout.marginBottom);

        const cellWidth = (areaRight - areaLeft) / columns;
        const cellHeight = (areaBottom - areaTop) / rows;

        const allCells = [];
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < columns; col++) {
                allCells.push({
                    x: areaLeft + cellWidth * (col + 0.5),
                    y: areaTop + cellHeight * (row + 0.5)
                });
            }
        }

        for (let i = allCells.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [allCells[i], allCells[j]] = [allCells[j], allCells[i]];
        }

        return allCells;
    }


    createPlayerShip() {
        const [startX, startY] = mapConfig.shipStartPosition;
        this.playerShip = this.add.sprite(this.sceneWidth * startX, this.sceneHeight * startY, 'playerShip');

        this.shipAnimations = {
            upRight: { key: 'upRight', start: 0, end: 4, flipX: false },
            upLeft: { key: 'upLeft', start: 0, end: 4, flipX: true },
            right: { key: 'right', start: 5, end: 9, flipX: false },
            left: { key: 'left', start: 5, end: 9, flipX: true },
            downRight: { key: 'downRight', start: 10, end: 15, flipX: false },
            downLeft: { key: 'downRight', start: 10, end: 15, flipX: true }
        };

        this.playShipAnimation('upLeft');
    }

    playShipAnimation(direction) {
        const animationConfig = this.shipAnimations[direction];
        if (!animationConfig) return;

        if (!this.anims.exists(animationConfig.key)) {
            this.anims.create({
                key: animationConfig.key,
                frames: this.anims.generateFrameNumbers('playerShip', { start: animationConfig.start, end: animationConfig.end }),
                frameRate: 4,
                repeat: -1,
                yoyo: true,
            });
        }
        this.playerShip.setFlipX(animationConfig.flipX);
        this.playerShip.anims.play(animationConfig.key);
    }

    determineShipDirection(fromX, fromY, toX, toY) {
        const angle = Math.atan2(toY - fromY, toX - fromX) * (180 / Math.PI);

        if (angle >= -30 && angle < 30) return 'right';
        if (angle >= 30 && angle < 90) return 'downRight';
        if (angle >= 90 && angle < 150) return 'downLeft';
        if (angle >= 150 || angle < -150) return 'left';
        if (angle >= -150 && angle < -90) return 'upLeft';
        return 'upRight';
    }

    generateRouteToIsland(targetX, targetY) {
        const startX = this.playerShip.x;
        const startY = this.playerShip.y;

        const deltaX = targetX - startX;
        const deltaY = targetY - startY;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        const curveStrength = distance * 0.2;

        const midX = (startX + targetX) / 2;
        const midY = (startY + targetY) / 2;
        const controlX = midX - (deltaY / distance) * curveStrength;
        const controlY = midY + (deltaX / distance) * curveStrength;

        const stepCount = 3;
        const waypoints = [];

        for (let i = 1; i <= stepCount; i++) {
            const t = i / stepCount;
            const oneMinusT = 1 - t;
            waypoints.push({
                x: oneMinusT * oneMinusT * startX + 2 * oneMinusT * t * controlX + t * t * targetX,
                y: oneMinusT * oneMinusT * startY + 2 * oneMinusT * t * controlY + t * t * targetY
            });
        }

        return waypoints;
    }

    moveShipToIsland(islandConfig, islandPosition) {
        if (this.isPlayerShipMoving) return;
        this.isPlayerShipMoving = true;

        const waypoints = this.generateRouteToIsland(islandPosition.x, islandPosition.y);
        const duration = mapConfig.stepDuration;

        const route = waypoints.map((waypoint, index) => {
            const previousX = index === 0 ? this.playerShip.x : waypoints[index - 1].x;
            const previousY = index === 0 ? this.playerShip.y : waypoints[index - 1].y;
            const direction = this.determineShipDirection(previousX, previousY, waypoint.x, waypoint.y);
            const isLastStep = index === waypoints.length - 1;

            const step = {
                at: index * duration,
                tween: {
                    targets: this.playerShip,
                    x: waypoint.x,
                    y: waypoint.y,
                    duration,
                    ease: 'Linear',
                    onStart: () => this.playShipAnimation(direction)
                }
            };

            if (isLastStep) {
                step.tween.onComplete = () => {
                    this.cameras.main.fadeOut(1000);
                    this.cameras.main.once('camerafadeoutcomplete', () => {
                        this.scene.start('QuizScene', { chosenIsland: islandConfig.quizFile });
                    });
                };
            }

            return step;
        });

        const timeline = this.add.timeline(route);
        timeline.play();
    }

    setupBonobo() {
        this.bonobo = new Bonobo(this, this.sceneWidth * 0.175, this.sceneHeight * 0.925, {
            texture: 'bonoboSpyglass',
            balloonTexture: 'bonoboDialogueBalloonSmall',
            flipX: false,
            balloonOffsetX: +0.2,
            balloonOffsetY: -0.8,
            textOffsetX: 0.05,
            textOffsetY: -0.2,
            textWordWrapWidth: 0.875
        });
        this.bonobo.setBalloonText('Toque na ilha para qual iremos navegar', TextStyles.Names.DIALOGUE_BALLOON_SMALL);
    }
}
