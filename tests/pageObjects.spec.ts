import {test, expect} from "@playwright/test"
import { PageManager } from "./page-objects/pageManager"
import {faker} from '@faker-js/faker'  //npm i @faker-js/faker --save-dev --force /////es el comando para instalar la dependencia


test.beforeEach(async ({page}, testInfo) => { 
    await page.goto("/") //toma la URL base del archivo de config 
})

test('Navigion Pages @smoke @regresion', async ({page}) => {  //VER: carpeta page-objects, archivo navigationPage.ts
    const pm = new PageManager(page)
    await pm.navigateTo().formLayoutsPage()
    await pm.navigateTo().datepickerPage()
    await pm.navigateTo().smartTablePage()
    await pm.navigateTo().toastrPage()
    await pm.navigateTo().tooltipPage()
})


test('Parametrized Methods @smoke', async ({page}) => { //npx playwright test --project=chromium --grep @smoke
    const pm = new PageManager(page)

    const randomFullName = faker.person.fullName()
    const randomEmail = `${randomFullName.replace(' ', '')}${faker.number.int(100)}@test.com` //replace elimina el espacio en este caso
    await pm.navigateTo().formLayoutsPage()
    await pm.onFormLayoutsPage().submitUsingTheGridFormWithCredentialsAndSelectOption(process.env.USERNAME, process.env.PASSWORD, 'Option 1')
    //capturas de pantalla
    await page.screenshot({path: 'sreenshots/formLayoutsPage.png'}) //despues de el paso inmendiatamente anterior se crea una captura y se guarda en el path especificado 
    const buffer = await page.screenshot()
    console.log(buffer.toString('base64'))
    await pm.onFormLayoutsPage().submitInLineFormWithNameEmailAndCheckbox(randomFullName, randomEmail, false)
    await page.locator('nb-card', {hasText: "Inline form"}).screenshot({path: 'sreenshots/inlineForm.png'}) //las capturas tambien pueden ser de un locator es particular

    await pm.navigateTo().datepickerPage()
    await pm.onDatepickerPage().selectCommonDatePickerDateFromToday(7)
    await pm.onDatepickerPage().selectDatepikerWithRangeFromToday(6, 15)
}) 