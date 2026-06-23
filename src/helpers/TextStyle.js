const baseShadow = {
    offsetX: 1,
    offsetY: 1,
    color: '#000000',
    blur: 2,
    stroke: true,
    fill: true,
};

const styles = {
    subject: {
        fontFamily: 'Poppins',
        fontSize: '48px',
        align: 'center',
        color: '#000000',
        fontStyle: 'bold',
        padding: { x: 12, y: 12 },
        shadow: baseShadow
    },
    islandName: {
        fontFamily: 'Poppins',
        fontSize: '32px',
        align: 'center',
        color: '#000000',
        fontStyle: 'bold',
        padding: { x: 12, y: 12 },
        shadow: baseShadow
    },
    title: {
        fontFamily: 'Poppins',
        fontSize: '36px',
        align: 'center',
        color: '#000000',
        fontStyle: 'bold',
        padding: { x: 12, y: 12 },
        shadow: baseShadow
    },
    context: {
        fontFamily: 'Poppins',
        fontSize: '32px',
        align: 'center',
        color: '#000000',
        fontStyle: 'bold',
        padding: { x: 12, y: 12 },
        shadow: baseShadow
    },
    question: {
        fontFamily: 'Poppins',
        fontSize: '32px',
        align: 'center',
        color: '#000000',
        fontStyle: 'bold',
        padding: { x: 12, y: 12 },
        shadow: baseShadow
    },
    answer: {
        fontFamily: 'Poppins',
        fontSize: '28px',
        align: 'center',
        color: '#000000',
        padding: { x: 12, y: 12 },
        shadow: baseShadow
    },
    dialogueBalloon: {
        fontFamily: 'Poppins',
        fontSize: '56px',
        align: 'center',
        color: '#000000',
        padding: { x: 12, y: 12 },
        shadow: baseShadow
    },
    dialogueBalloonSmall: {
        fontFamily: 'Poppins',
        fontSize: '28px',
        align: 'center',
        color: '#000000',
        padding: { x: 12, y: 12 },
        shadow: baseShadow
    }
};

const camelCaseToUpperSnakeCase = (camelCaseName) => {
    return camelCaseName.replace(/([A-Z])/g, '_$1').toUpperCase();
};

export class TextStyles {
    static Names = Object.freeze(
        Object.fromEntries(
            Object.keys(styles).map(name => [camelCaseToUpperSnakeCase(name), name])
        )
    );

    static getConfig(textType) {
        if (!styles[textType]) {
            console.warn(`[TextStyles] Configuração "${textType}" não encontrada. Usando "context" como fallback.`);
            return styles.context;
        }
        return styles[textType];
    }

    static getConfigNames() {
        return Object.keys(styles);
    }
}
