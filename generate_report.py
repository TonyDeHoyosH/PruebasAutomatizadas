import os
import glob
from docx import Document
from docx.shared import Inches

def get_latest_screenshots(folder_path, user_list):
    # Obtiene la captura más reciente por cada usuario
    screenshots = {}
    for user in user_list:
        files = glob.glob(os.path.join(folder_path, f"*{user}*.png"))
        if files:
            files.sort(key=os.path.getmtime, reverse=True)
            screenshots[user] = files[0]
    return screenshots

def create_report():
    doc = Document()
    doc.add_heading('Reporte de Pruebas Automatizadas: SauceDemo', 0)
    
    doc.add_paragraph('Este documento presenta la evidencia de la ejecución de pruebas automatizadas sobre la página https://www.saucedemo.com/.')
    doc.add_paragraph('Ambas suites, programadas en Java (Selenium) y JavaScript (Cypress), fueron desarrolladas y estructuradas con el apoyo de Inteligencia Artificial (Antigravity AI Agent).')
    
    # -------- PROYECTO SELENIUM --------
    doc.add_heading('1. Proyecto Selenium (Java)', level=1)
    doc.add_paragraph('El código fue programado en Java 21 utilizando Selenium WebDriver guiado por JUnit 5 Parametrized Tests.')
    
    java_file = r"C:\Workspace\uni\2026\5A\Calidad\Pruebas2\SeleniumJava\src\test\java\com\saucedemo\tests\SauceDemoTest.java"
    try:
        with open(java_file, 'r', encoding='utf-8') as f:
            code = f.read()
            doc.add_heading('Código Fuente - SauceDemoTest.java:', level=2)
            doc.add_paragraph(code)
    except Exception as e:
        doc.add_paragraph(f"Error al cargar el código Java: {e}")

    # -------- PROYECTO CYPRESS --------
    doc.add_heading('2. Proyecto Cypress (JavaScript)', level=1)
    doc.add_paragraph('El código fue programado sobre un entorno local de Node.js, iterando para cada usuario e intentando simular hasta 4 compras con capturas de pantalla integradas en el framework y fallos programados por el entorno.')
    
    cy_file = r"C:\Workspace\uni\2026\5A\Calidad\Pruebas2\CypressProject\cypress\e2e\saucedemo.cy.js"
    try:
        with open(cy_file, 'r', encoding='utf-8') as f:
            code = f.read()
            doc.add_heading('Código Fuente - saucedemo.cy.js:', level=2)
            doc.add_paragraph(code)
    except Exception as e:
        doc.add_paragraph(f"Error al cargar el código Cypress: {e}")

    # -------- CAPTURAS DE PANTALLA --------
    doc.add_heading('3. Evidencias y Capturas de Pantalla', level=1)
    
    users = [
        'standard_user', 'locked_out_user', 'problem_user',
        'performance_glitch_user', 'error_user', 'visual_user'
    ]
    
    doc.add_heading('3.1 Capturas Selenium Java', level=2)
    selenium_shots = get_latest_screenshots(r"C:\Workspace\uni\2026\5A\Calidad\Pruebas2\SeleniumJava\screenshots", users)
    for user in users:
        if user in selenium_shots:
            doc.add_paragraph(f"Usuario: {user}")
            try:
                doc.add_picture(selenium_shots[user], width=Inches(5))
            except Exception as e:
                doc.add_paragraph(f"No se pudo adjuntar la imagen para {user}: {e}")

    doc.add_heading('3.2 Capturas Cypress', level=2)
    cy_shots_dir = r"C:\Workspace\uni\2026\5A\Calidad\Pruebas2\CypressProject\cypress\screenshots\saucedemo.cy.js"
    cypress_shots = get_latest_screenshots(cy_shots_dir, users)
    for user in users:
        if user in cypress_shots:
            doc.add_paragraph(f"Usuario: {user}")
            try:
                doc.add_picture(cypress_shots[user], width=Inches(5))
            except Exception as e:
                doc.add_paragraph(f"No se pudo adjuntar la imagen para {user}: {e}")
                
    # Guardar documento
    output_path = r"C:\Workspace\uni\2026\5A\Calidad\Pruebas2\Reporte_Pruebas_SauceDemo.docx"
    doc.save(output_path)
    print(f"✅ Documento generado exitosamente en: {output_path}")

if __name__ == '__main__':
    create_report()
