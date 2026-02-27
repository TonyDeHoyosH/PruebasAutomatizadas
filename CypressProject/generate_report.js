const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun } = require('docx');

const users = [
    'standard_user',
    'locked_out_user',
    'problem_user',
    'performance_glitch_user',
    'error_user',
    'visual_user'
];

function getLatestScreenshot(folderPath, user) {
    if (!fs.existsSync(folderPath)) return null;
    const files = fs.readdirSync(folderPath)
        .filter(file => file.includes(user) && file.endsWith('.png'))
        .map(file => {
            const fullPath = path.join(folderPath, file);
            return {
                path: fullPath,
                time: fs.statSync(fullPath).mtime.getTime()
            };
        })
        .sort((a, b) => b.time - a.time);

    return files.length > 0 ? files[0].path : null;
}

async function createReport() {
    const childrenNodes = [];

    childrenNodes.push(
        new Paragraph({
            text: "Reporte de Pruebas Automatizadas: SauceDemo",
            heading: HeadingLevel.TITLE,
        }),
        new Paragraph({
            children: [
                new TextRun({
                    text: "Este documento presenta la evidencia de la ejecución de pruebas automatizadas sobre la página https://www.saucedemo.com/. ",
                }),
                new TextRun({
                    text: "Ambas suites, programadas en Java (Selenium) y JavaScript (Cypress), fueron desarrolladas y estructuradas con el apoyo de Inteligencia Artificial (Antigravity AI Agent). ",
                    bold: true
                })
            ],
        }),

        // --- Selenium ---
        new Paragraph({ text: "1. Proyecto Selenium (Java)", heading: HeadingLevel.HEADING_1 }),
        new Paragraph({ text: "El código fue programado en Java 21 utilizando Selenium WebDriver y JUnit 5 Parametrized Tests." })
    );

    // Leer Java File
    const javaFile = path.resolve(__dirname, '../SeleniumJava/src/test/java/com/saucedemo/tests/SauceDemoTest.java');
    try {
        const javaCode = fs.readFileSync(javaFile, 'utf8');
        childrenNodes.push(
            new Paragraph({ text: "Código Fuente - SauceDemoTest.java:", heading: HeadingLevel.HEADING_2 }),
            new Paragraph({ text: javaCode })
        );
    } catch (e) {
        childrenNodes.push(new Paragraph({ text: "Error leyendo Selenium Code: " + e.message }));
    }

    // --- Cypress ---
    childrenNodes.push(
        new Paragraph({ text: "2. Proyecto Cypress (JavaScript)", heading: HeadingLevel.HEADING_1 }),
        new Paragraph({ text: "El código de Cypress itera por los 6 usuarios agregando artículos y documentando fallos provocados en los usuarios inválidos." })
    );

    const cyFile = path.resolve(__dirname, 'cypress/e2e/saucedemo.cy.js');
    try {
        const cyCode = fs.readFileSync(cyFile, 'utf8');
        childrenNodes.push(
            new Paragraph({ text: "Código Fuente - saucedemo.cy.js:", heading: HeadingLevel.HEADING_2 }),
            new Paragraph({ text: cyCode })
        );
    } catch (e) {
        childrenNodes.push(new Paragraph({ text: "Error leyendo Cypress Code: " + e.message }));
    }

    // --- Evidencias ---
    childrenNodes.push(new Paragraph({ text: "3. Evidencias y Capturas de Pantalla", heading: HeadingLevel.HEADING_1 }));

    // Capturas Selenium
    childrenNodes.push(new Paragraph({ text: "3.1 Capturas Selenium Java", heading: HeadingLevel.HEADING_2 }));
    const selDir = path.resolve(__dirname, '../SeleniumJava/screenshots');
    for (const user of users) {
        const shot = getLatestScreenshot(selDir, user);
        if (shot) {
            childrenNodes.push(new Paragraph({ children: [new TextRun({ text: `Usuario: ${user}` })] }));
            try {
                const imageBuffer = fs.readFileSync(shot);
                childrenNodes.push(new Paragraph({
                    children: [
                        new ImageRun({
                            data: imageBuffer,
                            transformation: { width: 500, height: 300 },
                        })
                    ]
                }));
            } catch (e) {
                childrenNodes.push(new Paragraph({ text: `No se pudo incluir la imagen de Selenium para ${user}` }));
            }
        }
    }

    // Capturas Cypress
    childrenNodes.push(new Paragraph({ text: "3.2 Capturas Cypress", heading: HeadingLevel.HEADING_2 }));
    const cyDir = path.resolve(__dirname, 'cypress/screenshots/saucedemo.cy.js');
    for (const user of users) {
        const shot = getLatestScreenshot(cyDir, user);
        if (shot) {
            childrenNodes.push(new Paragraph({ children: [new TextRun({ text: `Usuario: ${user}` })] }));
            try {
                const imageBuffer = fs.readFileSync(shot);
                childrenNodes.push(new Paragraph({
                    children: [
                        new ImageRun({
                            data: imageBuffer,
                            transformation: { width: 500, height: 300 },
                        })
                    ]
                }));
            } catch (e) {
                childrenNodes.push(new Paragraph({ text: `No se pudo incluir la imagen de Cypress para ${user}` }));
            }
        }
    }

    const doc = new Document({
        sections: [{
            children: childrenNodes
        }]
    });

    const outputPath = path.resolve(__dirname, '../Reporte_Pruebas_SauceDemo.docx');
    Packer.toBuffer(doc).then((buffer) => {
        fs.writeFileSync(outputPath, buffer);
        console.log(`✅ Documento generado exitosamente en: ${outputPath}`);
    });
}

createReport();
