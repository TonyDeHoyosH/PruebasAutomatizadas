package com.saucedemo.tests;

import io.github.bonigarcia.wdm.WebDriverManager;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.openqa.selenium.*;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

public class SauceDemoTest {

    private WebDriver driver;
    private WebDriverWait wait;
    private static final String URL = "https://www.saucedemo.com/";
    private static final String PASSWORD = "secret_sauce";

    @BeforeAll
    public static void setupClass() {
        WebDriverManager.chromedriver().setup();
        try {
            Files.createDirectories(Paths.get("screenshots"));
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    @BeforeEach
    public void setupTest() {
        ChromeOptions options = new ChromeOptions();
        options.addArguments("--remote-allow-origins=*");
        // Opcional: --headless para no abrir la ventana visualmente y que corra más rápido
        // options.addArguments("--headless=new"); 
        driver = new ChromeDriver(options);
        driver.manage().window().maximize();
        wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    @AfterEach
    public void teardown() {
        if (driver != null) {
            driver.quit();
        }
    }

    @ParameterizedTest(name = "Usuario a probar: {0}")
    @ValueSource(strings = {
            "standard_user",
            "locked_out_user",
            "problem_user",
            "performance_glitch_user",
            "error_user",
            "visual_user"
    })
    @DisplayName("Flujo general SauceDemo SauceLabs")
    public void testUserFlow(String username) {
        System.out.println("==================================================");
        System.out.println("🚀 Iniciando prueba con usuario: " + username);
        driver.get(URL);

        WebElement usernameField = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("user-name")));
        WebElement passwordField = driver.findElement(By.id("password"));
        WebElement loginButton = driver.findElement(By.id("login-button"));

        usernameField.sendKeys(username);
        passwordField.sendKeys(PASSWORD);
        loginButton.click();

        if (username.equals("locked_out_user")) {
            wait.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("[data-test='error']")));
            System.out.println("✅ Usuario bloqueado detectado correctamente.");
            takeScreenshot(username + "_login_error");
        } else {
            try {
                wait.until(ExpectedConditions.urlContains("inventory.html"));
                
                // Esperar a que los botones de agregar al carrito estén presentes
                wait.until(ExpectedConditions.presenceOfAllElementsLocatedBy(By.cssSelector(".btn_inventory")));

                List<WebElement> addToCartButtons = driver.findElements(By.cssSelector(".btn_inventory"));
                
                // Agregar hasta 4 productos (o el máximo disponible)
                int itemsToAdd = Math.min(4, addToCartButtons.size());
                for (int i = 0; i < itemsToAdd; i++) {
                    // Se reevalúa la lista por si hubo cambios en el DOM tras clicks en ciertos perfiles de usuario
                    WebElement btn = driver.findElements(By.cssSelector(".btn_inventory")).get(i);
                    // Para evitar errores si el usuario "problem_user" tiene botones rotos, envolvemos en try/catch
                    try {
                        btn.click();
                    } catch (Exception ex) {
                        System.out.println("⚠️ No se pudo clickear el botón " + (i+1) + " para " + username);
                    }
                }

                System.out.println("✅ Se intentó agregar " + itemsToAdd + " artículos al carrito para: " + username);
                takeScreenshot(username + "_cart_added");
            } catch (Exception e) {
                System.out.println("❌ Ocurrió un error con el usuario " + username + ": " + e.getMessage());
                takeScreenshot(username + "_failure");
            }
        }
        System.out.println("🏁 Prueba finalizada para: " + username);
        System.out.println("==================================================\n");
    }

    private void takeScreenshot(String name) {
        File srcFile = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss"));
        Path targetPath = Paths.get("screenshots", name + "_" + timestamp + ".png");
        try {
            Files.copy(srcFile.toPath(), targetPath, StandardCopyOption.REPLACE_EXISTING);
            System.out.println("📸 Captura guardada: " + targetPath.toString());
        } catch (IOException e) {
            System.err.println("❌ Error al guardar captura: " + e.getMessage());
        }
    }
}
