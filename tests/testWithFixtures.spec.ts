import {test} from './test-options'  //esta version de test inclyte a lo especificado en el archivo de test-options
import {faker} from '@faker-js/faker'  //npm i @faker-js/faker --save-dev --force /////es el comando para instalar la dependencia


//test.beforeEach(async ({page}, testInfo) => { 
//    await page.goto("/") //toma la URL base del archivo de config 
//})


test('Parametrized Methods', async ({pageManager}) => { //cambiamos el fixture por defecto "page" por nuestro "pageManager" que creamos en test-options
    //const pm = new PageManager(page)
    const randomFullName = faker.person.fullName()
    const randomEmail = `${randomFullName.replace(' ', '')}${faker.number.int(100)}@test.com` //replace elimina el espacio en este caso
    
    //await pm.navigateTo().formLayoutsPage()
    await pageManager.onFormLayoutsPage().submitUsingTheGridFormWithCredentialsAndSelectOption(process.env.USERNAME, process.env.PASSWORD, 'Option 1')
    await pageManager.onFormLayoutsPage().submitInLineFormWithNameEmailAndCheckbox(randomFullName, randomEmail, false)

}) 