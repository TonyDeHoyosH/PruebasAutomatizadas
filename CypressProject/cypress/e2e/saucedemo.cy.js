describe('SauceDemo E2E Tests con diferentes usuarios', () => {

    const users = [
        'standard_user',
        'locked_out_user',
        'problem_user',
        'performance_glitch_user',
        'error_user',
        'visual_user'
    ];

    const password = 'secret_sauce';

    users.forEach((username) => {
        it(`Prueba de flujo completo para el usuario: ${username}`, () => {
            // 1. Ir a la página
            cy.visit('/');

            // 2. Ingresar credenciales
            cy.get('#user-name').type(username);
            cy.get('#password').type(password);
            cy.get('#login-button').click();

            if (username === 'locked_out_user') {
                // Validar mensaje de error de usuario bloqueado
                cy.get('[data-test="error"]').should('be.visible');
                cy.screenshot(`${username}_login_error`);
                cy.log(`✅ Usuario bloqueado simulado y verificado: ${username}`);
            } else {
                // Para los demás usuarios, verificar que entramos al inventario
                // Algunos usuarios como problem o error podrían tener issues visuales, 
                // pero todos (salvo locked_out) deberían pasar el login en principio
                cy.url().should('include', '/inventory.html');

                // 3. Obtener botones de "Agregar al carrito" e intentar añadir hasta 4 ítems
                cy.get('.btn_inventory').then($buttons => {
                    // Tomar hasta 4 botones, o la cantidad que haya disponible
                    const itemsToAdd = Math.min(4, $buttons.length);

                    for (let i = 0; i < itemsToAdd; i++) {
                        // Intentamos hacer click, usamos {force: true} para sortear errores en usuarios
                        // como visual_user o problem_user que puedan tener la interfaz sobrepuesta
                        cy.wrap($buttons.eq(i)).click({ force: true });
                    }
                    cy.log(`✅ Se intentó agregar ${itemsToAdd} artículos al carrito para: ${username}`);
                });

                // 4. Tomar captura de pantalla de los artículos en la lista
                cy.screenshot(`${username}_cart_added`);
            }
        });
    });
});
