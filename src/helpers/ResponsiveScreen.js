export class ResponsiveScreen {
    constructor(scene) {
        this.actualScene = scene;
        this.responsiveObjects = [];
    }

    initialize() {
        this.actualScene.scale.on('resize', this.handleResize, this);
        return this;
    }

    addObject(gameObject){
        this.responsiveObjects.push(gameObject);
        return gameObject;
    }

    handleResize(gameSize) {
        const { width, height } = gameSize;
        const baseWidth = this.actualScene.game.config.width;
        const baseHeight = this.actualScene.game.config.height;

        let newScale = Math.min(width / baseWidth, height / baseHeight);

        this.responsiveObjects.forEach(obj => {
            if(obj.active){
                obj.setScale(newScale);
            }
        })
    }
}