import {test, expect} from "@playwright/test"

//Main Hook
test.beforeEach(async ({page}, testInfo) => {  //esto se llama Hook: se hace para evitar la repeticion de codigo. Antes de cadfa test se ejecutara este codigo
    await page.goto(process.env.URL)  //esta es una pagina que espera 15seg a que aparezca un mensaje de exito luego de presionar el boton -- VER ARCHIVO .env
    await page.getByText("Button Triggering AJAX Request").click() 
    testInfo.setTimeout(testInfo.timeout + 2000)  //para cada test, se aumenta el timeout (sin modificar el timeoput original que puede ser usado por otros archivos)
})




test('Auto Waiting', async ({page}) => {  //LISTA DE METODOS QUE UTILIZAN AUTOWAITING: https://playwright.dev/docs/actionability
    
    //Por defecto, y para los metodos que soportan autowaiting, Playwright espera 30segundos a que se pueda realizar la accion (en este caso, presionar el mensaje despues de 15seg del click)
    //Si se desea cambiar esto, en el archivo playwright.config.ts escribimos (en ms):
    //timeout: 10000,
    
    const successMessage = page.locator('.bg-success')
    await successMessage.click()
    //const text = await successMessage.textContent()  //textcontent si espera a que se encuentre el elemento web antes de devolver el contenido
    
    
    await successMessage.waitFor({state: "attached"}) //debido a que alltextcontent no implementa autowait, generamos la espera
    const text = await successMessage.allTextContents() //Devuelve un array con los textContent de lo que haya matcheando en ese instante.
                                                        
    expect(text).toContain('Data loaded with AJAX get request.')

    await expect(successMessage).toHaveText('Data loaded with AJAX get request.', {timeout: 20000})  //sobreescribe el expectTimeout
})





test('Alternative Waits', async ({page}) => {  //para trabajar con metodos queno tienen configurada la espera automatica
    const successMessage = page.locator('.bg-success')  

    //1. Wait for element
    await page.waitForSelector('.bg-success')
    

    //2. Wait for particular response
    //await page.waitForResponse('http://uitestingplayground.com/ajaxdata')


    //3. Wait for network calls to be completed ('Not recomended')
    //await page.waitForLoadState('networkidle')   //Le dice a Playwright: esperá hasta que la página esté “tranquila” a nivel red


    //4. Hardcoding a wait
    //await page.waitForTimeout(5000)


    //5. Ver otros tipos de waitFor

    const text = await successMessage.allTextContents()  //allTextContext no tiene autowaiting
    expect(text).toContain('Data loaded with AJAX get request.')


})




test('Timeouts', async ({page}) => {
    test.setTimeout(10000) //este metodo sobreescribe testTimeout (timeout en playwright.config.ts)
    test.slow() //slow() triplica el testTimeout (timeout en playwright.config.ts). Se puede usar cuando sabes que estas probando una funcionalidad lenta
    const successMessage = page.locator('.bg-success')
    await successMessage.click({timeout: 16000})  //sobreescribe el actionTimeout de playwight.config.ts. Si es menor que testTimeout, no funciona



})

//TIMEOUTS:
//1. globalTimeout
//  2. testTimeout (en playwright.config.ts es simlemente timeout)
//      3. actionTimeout → se configura en la seccion de use en playwight.config.ts
//      3. navigationTimeout → se configura en la seccion de use en playwight.config.ts
//      3. expectTimeout
// Siempre se puede sobreescribir utilizando {timeout: xxxx}