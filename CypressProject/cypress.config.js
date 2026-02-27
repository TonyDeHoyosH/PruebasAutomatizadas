const { defineConfig } = require("cypress");

module.exports = defineConfig({
    e2e: {
        setupNodeEvents(on, config) {
            // implement node event listeners here
        },
        baseUrl: 'https://www.saucedemo.com',
        video: false,           // Desactivamos video para enfocarnos solo en capturas
        screenshotOnRunFailure: true, // Capturas automáticas cuando falla un assert
        supportFile: false,
    },
});
