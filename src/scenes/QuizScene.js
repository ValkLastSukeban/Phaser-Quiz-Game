import { TextStyles } from '../helpers/TextStyle.js';
import { setupDevRestartButton, setupDevSkipButton } from '../helpers/DevTools.js';
import { PlayerData } from '../managers/PlayerData.js';
import { Bonobo } from '../components/Bonobo.js';

export class QuizScene extends Phaser.Scene {
    constructor() {
        super('QuizScene');
    }

    init(data) {
        this.quizSubject = data.chosenIsland;
    }

    preload() {
        this.load.json('quizData', `../src/json/${this.quizSubject}`);

        this.load.on('filecomplete-json-quizData', () => {
            const quizData = this.cache.json.get('quizData');
            const backgrounds = quizData.backgrounds || [];
            backgrounds.forEach(({ key, file }) => {
                this.load.image(key, `assets/sprites/${file}.webp`);
            });
        });

        this.load.spritesheet('coinSpritesheet', 'assets/sprites/coinSpritesheet.webp', { frameWidth: 51, frameHeight: 52 });
        this.load.image('bonoboHoldingBanner', 'assets/sprites/bonoboHoldingBanner.webp');
        this.load.image('bonoboHoldingMap', 'assets/sprites/bonoboHoldingMap.webp');
        this.load.image('scrollSprite', 'assets/sprites/scroll.webp');
        this.load.image('dialogueBalloonSmall', 'assets/sprites/dialogueBalloonSmall.webp');
        this.load.image('bonoboThanks', 'assets/sprites/bonoboThanks.webp');
        this.load.audio('scrollOpen', 'assets/audio/scrollOpen.ogg');
        this.load.audio('scrollClose', 'assets/audio/scrollClose.ogg');
        this.load.audio('coinsFalling', 'assets/audio/coinsFalling.ogg');
    }

    create() {
        this.sceneWidth = this.scale.width;
        this.sceneHeight = this.scale.height;
        this.currentQuestionIndex = 0;
        this.loadedJson = null;
        this.loadedJsonQuestions = null;
        this.isAnswerChosen = false;
        this.player = PlayerData.get();
        this.player.score = 0;
        this.player.answers = [];

        setupDevRestartButton(this);
        this.cameraFadeIn();
        this.setupBackground();
        this.setupBonobo();
        this.setupScroll();
        this.loadQuizData();
    }

    cameraFadeIn() {
        this.cameras.main.fadeIn(1000);
    }

    setupBackground() {
        this.background = this.add.sprite(this.sceneWidth * 0.5, this.sceneHeight * 0.5, 'quizBackground_0').setAlpha(0);
        this.background.setInteractive();

        this.tweens.chain({
            targets: this.background,
            loop: -1,
            tweens: [
                { targets: this.background, x: '+= 800', duration: 20000, ease: 'Sine.easeInOut', yoyo: true },
                { targets: this.background, x: '-= 800', duration: 20000, ease: 'Sine.easeInOut', yoyo: true }
            ]
        });

        this.backgroundFadeIn = this.tweens.add({
            targets: this.background,
            duration: 1000,
            alpha: 1,
            ease: 'Sine',
            persist: true,
            paused: true
        });
        this.backgroundFadeIn.play();

        this.backgroundFadeOut = this.tweens.add({
            targets: this.background,
            duration: 1000,
            alpha: 0,
            persist: true,
            paused: true,
            onComplete: () => {
                this.background.setTexture(this.background.getData('newBackgroundTexture'));
                this.backgroundFadeIn.play();
            }
        });

        this.backgroundIndex = 0;
    }

    showNextBackground() {
        const textureKey = 'quizBackground_' + this.backgroundIndex;

        if (this.textures.exists(textureKey) && this.background.texture.key !== textureKey) {
            this.background.setData('newBackgroundTexture', textureKey);
            this.backgroundFadeOut.play();
        }
        this.backgroundIndex++;
    }

    setupBonobo() {
        this.bonobo = new Bonobo(this, 0, 0, {
            texture: 'bonoboHoldingBanner',
            balloonTexture: 'dialogueBalloonSmall',
            flipX: true,
            balloonOffsetX: -0.2,
            balloonOffsetY: -0.2,
            textOffsetX: 0,
            textOffsetY: -0.1,
            textWordWrapWidth: 0.875,
            depth: 1
        });
        this.bonobo.balloon.setScale(1.2);
        this.bonobo.container.setPosition(this.sceneWidth * 0.8, this.sceneHeight * 0.9);
        this.bonobo.hide();

        this.bonobo.setBalloonTextArray([
            'Onde será que está o tesouro?',
            'Responde essa por mim, vai',
            'Me ajude a encontrar o tesouro e eu até te dou um pouco',
            'Preciso de ajuda com essas perguntas',
            'Você consegue quebrar esse galho?',
            'Cada macaco no seu galho é uma ideia já ultrapassada',
            'Já pensou o que vai fazer com o tesouro?',
            'Estou admirando sua concentração'
        ]);
    }

    setupScroll() {
        const scrollWordWrapConfig = { wordWrap: { width: this.sceneWidth * 0.57, useAdvancedWrap: true } };

        this.scrollSprite = this.add.sprite(this.sceneWidth * 0.025, this.sceneHeight * 0.015, 'scrollSprite').setOrigin(0, 0);
        this.subjectText = this.add.rexBBCodeText(0, 0, '', TextStyles.getConfig('subject')).setStyle(scrollWordWrapConfig);
        this.titleText = this.add.rexBBCodeText(0, 0, '', TextStyles.getConfig('title')).setStyle(scrollWordWrapConfig);
        this.contextText = this.add.rexBBCodeText(0, 0, '', TextStyles.getConfig('context')).setStyle(scrollWordWrapConfig);
        this.questionText = this.add.rexBBCodeText(0, 0, '', TextStyles.getConfig('question')).setStyle(scrollWordWrapConfig);

        this.answerTexts = [];
        for (let index = 0; index < 4; index++) {
            const answerText = this.add.rexBBCodeText(0, 0, '', TextStyles.getConfig('answer')).setStyle(scrollWordWrapConfig).setInteractive();
            this.answerTexts.push(answerText);
        }

        this.resultTexts = [];
        for (let index = 0; index < 6; index++) {
            this.resultTexts.push(this.add.rexBBCodeText(0, 0, '', TextStyles.getConfig('answer')).setStyle(scrollWordWrapConfig));
        }

        this.answerContainer = this.add.container(0, 0, this.answerTexts);
        this.resultContainer = this.add.container(0, 0, this.resultTexts);
        this.scrollContainer = this.add.container(0, 0, [
            this.scrollSprite, this.subjectText, this.titleText, this.contextText,
            this.questionText, this.answerContainer, this.resultContainer
        ]).setDepth(0);

        this.scrollOpenSound = this.sound.add('scrollOpen', { volume: 0.8, loop: false });
        this.scrollCloseSound = this.sound.add('scrollClose', { volume: 0.8, loop: false });

        this.nextTextPosition = new Phaser.Math.Vector2(0, 0);

        this.openScrollTween = this.tweens.add({
            targets: this.scrollContainer,
            alpha: 1,
            duration: 2000,
            ease: 'Sine',
            persist: true,
            paused: true,
            onStart: (tween) => {
                tween.targets.forEach(target => target.setAlpha(0));
                if (this.scrollCloseSound.isPlaying) this.scrollCloseSound.stop();
                this.scrollOpenSound.play();
            },
            onComplete: () => {
                if (this.onScrollOpenComplete) this.onScrollOpenComplete();
            }
        });

        this.closeScrollTween = this.tweens.add({
            targets: this.scrollContainer,
            duration: 1000,
            alpha: 0,
            persist: true,
            paused: true,
            onComplete: () => {
                this.isAnswerChosen = false;
                if (this.onScrollCloseComplete) this.onScrollCloseComplete();
            }
        });

        this.chosenAnswerTarget = null;
        this.answerHighlightTween = this.tweens.addCounter({
            from: 0,
            to: 100,
            duration: 1000,
            paused: true,
            persist: true,
            onStart: () => { this.isAnswerChosen = true; },
            onUpdate: (tween) => {
                const transitionColor = Phaser.Display.Color.Interpolate.ColorWithColor(
                    Phaser.Display.Color.ValueToColor('#ffffff'),
                    Phaser.Display.Color.ValueToColor('#ff9100'),
                    100,
                    tween.getValue()
                ).color;
                this.chosenAnswerTarget.setBackgroundColor(transitionColor);
            },
            onComplete: () => {
                this.chosenAnswerTarget.setBackgroundColor(null);
                this.closeScrollTween.play();
                this.showNextBackground();
            }
        });
    }

    clearScrollContent() {
        this.nextTextPosition.set(0, 0);
        this.subjectText.setText('');
        this.titleText.setText('');
        this.contextText.setText('');
        this.questionText.setText('');
        this.answerTexts.forEach(answerText => answerText.setText(''));
    }

    loadQuizData() {
        this.loadedJson = this.cache.json.get('quizData');
        this.loadedJsonQuestions = this.loadedJson.questions;
        this.player.scoreMax = this.loadedJsonQuestions.length;

        this.bonobo.changeTexture('bonoboHoldingMap', true);
        this.bonobo.showRandomBalloonText();

        setupDevSkipButton(this, 'Pular para Respostas', () => {
            this.loadedJsonQuestions.forEach(question => {
                const randomAnswerIndex = Phaser.Math.Between(0, question.answer.length - 1);
                const isCorrect = randomAnswerIndex === question.correctAnswerNumber;
                this.player.addAnswer(question.title, isCorrect);
            });
            this.currentQuestionIndex = this.loadedJsonQuestions.length;
            this.showResults();
        });

        this.showNextQuestion();
        this.showNextBackground();
    }

    showNextQuestion() {
        if (!this.loadedJson || !this.loadedJsonQuestions) return;

        this.clearScrollContent();
        this.bonobo.showRandomBalloonText();
        this.openScrollTween.play();

        const question = this.loadedJsonQuestions[this.currentQuestionIndex];
        if (!question) return;

        if (this.loadedJson.subject) {
            this.subjectText.setText(this.loadedJson.subject);
            this.subjectText.setPosition(this.scrollSprite.x + this.scrollSprite.displayWidth * 0.1, this.scrollSprite.y + this.scrollSprite.displayHeight * 0.066);
            this.nextTextPosition.set(this.subjectText.x, this.subjectText.y + this.subjectText.displayHeight);
        }

        if (question.title) {
            this.titleText.setText(question.title);
            this.titleText.setPosition(this.nextTextPosition.x, this.nextTextPosition.y);
            this.nextTextPosition.set(this.titleText.x, this.titleText.y + this.titleText.displayHeight);
        }

        if (question.context) {
            this.contextText.setText(question.context);
            this.contextText.setPosition(this.nextTextPosition.x, this.nextTextPosition.y);
            this.nextTextPosition.set(this.contextText.x, this.contextText.y + this.contextText.displayHeight);
        }

        if (question.question) {
            this.questionText.setText(question.question);
            this.questionText.setPosition(this.nextTextPosition.x, this.nextTextPosition.y);
            this.nextTextPosition.set(this.questionText.x, this.questionText.y + this.questionText.displayHeight);
        }

        if (question.answer) {
            question.answer.forEach((answerOption, index) => {
                const answerText = this.answerTexts[index];
                answerText.setText(answerOption);
                answerText.setPosition(this.nextTextPosition.x, this.nextTextPosition.y);
                answerText.setInteractive(
                    new Phaser.Geom.Rectangle(0, 0, answerText.width, answerText.height),
                    Phaser.Geom.Rectangle.Contains
                );
                answerText.off('pointerup');
                answerText.on('pointerup', () => this.handleAnswer(index, answerText));
                this.nextTextPosition.set(answerText.x, answerText.y + answerText.displayHeight);
            });
        }
    }

    handleAnswer(answerIndex, answerTextObject) {
        if (this.isAnswerChosen) return;

        const question = this.loadedJsonQuestions[this.currentQuestionIndex];
        const isCorrect = answerIndex === question.correctAnswerNumber;
        this.player.addAnswer(question.title, isCorrect);

        this.currentQuestionIndex++;

        if (this.currentQuestionIndex < this.loadedJsonQuestions.length) {
            this.onScrollCloseComplete = () => this.showNextQuestion();
        } else {
            this.onScrollCloseComplete = () => this.showResults();
        }

        this.chosenAnswerTarget = answerTextObject;
        this.answerHighlightTween.play();
    }

    showResults() {
        this.clearScrollContent();
        this.openScrollTween.play();

        if (this.loadedJson.subject) {
            this.subjectText.setText(this.loadedJson.subject);
            this.subjectText.setPosition(this.scrollSprite.x + this.scrollSprite.displayWidth * 0.1, this.scrollSprite.y + this.scrollSprite.displayHeight * 0.066);
            this.nextTextPosition.set(this.subjectText.x, this.subjectText.y + this.subjectText.displayHeight);
        }

        this.loadedJsonQuestions.forEach((question, index) => {
            const resultText = this.resultTexts[index];
            const answer = this.player.answers[index];
            const resultLabel = answer ? answer.resultado : 'Sem resposta';

            resultText.setBackgroundColor(resultLabel === 'Acertou' ? '#e4ffa3' : '#ffe5e5');
            resultText.setText(
                question.title + ': ' + resultLabel +
                '\n' + question.question +
                '\n' + question.correctAnswerText
            );
            resultText.setPosition(this.nextTextPosition.x, this.nextTextPosition.y);
            this.nextTextPosition.set(resultText.x, resultText.y + resultText.displayHeight);
        });

        this.bonobo.balloon.setVisible(false);
        this.bonobo.setBalloonTextVisible(false);

        const proceedText = this.add.rexBBCodeText(
            this.sceneWidth * 0.5,
            this.sceneHeight * 0.95,
            'Toque para prosseguir ao Tesouro',
            {
                fontFamily: 'Poppins',
                fontSize: '48px',
                color: '#000000',
                fontStyle: 'bold',
                align: 'center',
                backgroundColor: '#ffffff'
            }
        ).setOrigin(0.5).setDepth(3);

        this.tweens.add({
            targets: proceedText,
            alpha: 0.4,
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        this.onScrollOpenComplete = () => {
            this.background.once('pointerup', () => {
                this.goToTreasure();
            });
        };
    }

    goToTreasure() {
        this.tweens.add({
            targets: [this.scrollContainer, this.bonobo.container, this.background],
            duration: 1000,
            alpha: 0,
            onComplete: () => {
                this.scene.start('TreasureScene', {
                    quizSubject: this.quizSubject,
                    loadedJson: this.loadedJson,
                    loadedJsonQuestions: this.loadedJsonQuestions
                });
            }
        });
    }
}
