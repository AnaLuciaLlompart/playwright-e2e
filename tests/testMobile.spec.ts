import {test, expect} from "@playwright/test"


test('Input fields', async ({page}, testInfo) => {
    //esto se corre en el proyecto 'mobile'
    await page.goto("/")
    if(testInfo.project.name == 'mobile'){
        await page.locator('.sidebar-toggle').click() //el usuario mobil tiene que presionar el menu para ver Form and Layouts 
    }
    await page.getByText("Forms").click() 
    await page.getByText("Form Layouts").click()
    if(testInfo.project.name == 'mobile'){
        await page.locator('.sidebar-toggle').click() //el usuario mobil tiene que presionar el menu para ver Form and Layouts 
    }
    const usingTheGridEmailInput = page.locator('nb-card', {hasText: "Using the Grid"}).getByRole('textbox', {name: "Email"})
        
    await usingTheGridEmailInput.fill("test@test.com")  //ingresa texto por el input
    await usingTheGridEmailInput.clear()  //vacia el input, se debe hacer estas 2 cosas en lineas separadas
    await usingTheGridEmailInput.pressSequentially('ana@ana.com', {delay: 500}) //permite ver como el usuario va tipeando en el input (0.5s por tecla)
})