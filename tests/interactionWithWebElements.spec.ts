import {test, expect} from "@playwright/test"

//Main Hook
test.beforeEach(async ({page}) => {  //esto se llama Hook: se hace para evitar la repeticion de codigo. Antes de cadfa test se ejecutara este codigo
    await page.goto("/")  //toma la URL base del archivo de config   
    await page.getByText("Forms").click() 
    await page.getByText("Form Layouts").click()
})



//
//LESSON 1 : Locator Syntax Rules

test("Locator Syntax Rules", async({page}) => {
    //Playwright encuentra elementos de una web utilizando selectores:
    
    //by Tag name
    await page.locator("input").first().click()  //click() necesita await porque devuelve Promise //clickea el primer imput que encuetre

    //by ID
    page.locator("#inputEmail1")  

    //by Class value
    page.locator(".shape-rectangle")

    //by Attribute and Value
    page.locator('[placeholder="Email"]')

    //by Class value (full value)
    page.locator('[class="input-full-width size-medium status-basic shape-rectangle nb-transition"]')

    //combinar selectors diferentes
    page.locator('imput[placeholder="Email"]') //IMPORTANTE: no poner un espacio entre selectores

    //by Xpath (NO se recomienda en la documentacion)
    page.locator('//*[@id="inputEmail1"]')

    //by partial text match
    page.locator(':text("Using")')

    //by exact text match
    page.locator(':text-is("Using the Grid")')

})



//
//LESSON 2: User-Facing Locators

test("User-Facing Locators", async ({page}) => {
    await page.getByRole('textbox', {name: "Email"}).first().click()
    await page.getByRole('button', {name: "Sign in"}).first().click() //al haber muchos botones, filtramos por nombre

    await page.getByLabel('Email').first().click() //una label no tiene muchos atributos, la buscamos solo por el nombre

    await page.getByPlaceholder('Jane Doe').click() //placeholder es como un campo de input que ya tiene un tesxto que no se puede modificar

    await page.getByText('Using the Grid').click()

    await page.getByTestId('SignIn').click() //testid es un atributo de un elemento html propio de playwright. Se lo debemos agregar al emelento que deseamos testear (buscar en la lupita de search)

    await page.getByTitle('IoT Dashboard').click() //title es un atributo html

})



//
//LESSON 3: Locating Child Elements
test("Locating Child Elements", async ({page}) => {
    await page.locator('nb-card nb-radio :text-is("Option 1")').click()  //dentro del tag nb-card, dentro del tag nb-radio, buscame el texto Option 1
    await page.locator('nb-card').locator('nb-radio').locator(':text-is("Option 2")').click()  //otra manera de hacer lo mismo

    await page.locator('nb-card').getByRole('button', {name:"Sign In"}).first().click() //podemos combinar locators con user facin locators (getBy)

    await page.locator('nb-card').nth(3).getByRole('button').click() //devuelve el cuarto elemento que coincida
})



//
//LESSON 4: Locating Parent Elements

test("Locating Parent Elements",async({page})=>{
    await page.locator('nb-card', {hasText: "Using the Grid"}).getByRole('textbox', {name: "Email"}).click()
    await page.locator('nb-card', {has:page.locator('#inputEmail1')}).getByRole('textbox', {name: "Email"}).click()

    await page.locator('nb-card').filter({hasText: "Basic Form"}).getByRole('textbox',{name: "Email"}).click()
    await page.locator('nb-card').filter({has:page.locator('.status-danger')}).getByRole('button',{name: "Submit"}).click()
    
    //esta linea devuelve la nb-card que culple con los filtros, y dentro de esa nb-card buscamos el textbox "Email"
    await page.locator('nb-card').filter({has:page.locator('nb-checkbox')}).filter({hasText: "Sign in"}).getByRole('textbox',{name: "Email"}).click()

    //esta linea encuentra el unico Using the Grid, va un elemnto mas arriba (..) y selecciona el textbox "Email"
    await page.locator(':text-is("Using the Grid")').locator('..').getByRole('textbox',{name: "Email"}).click()
})



//
//LESSON 5: Reusing Locators

test('Reusing Locators', async ({page}) => {
    const basicform = page.locator('nb-card').filter({hasText: "Basic Form"})
    const emailField = basicform.getByRole('textbox', {name: "Email"})
    
    await emailField.fill('test@test.com')
    await basicform.getByRole('textbox',{name: "Password"}).fill('Welcome123')
    await basicform.locator('nb-checkbox').click()
    await basicform.getByRole('button').click()

    await expect(emailField).toHaveValue('test@test.com')  //expect se importa en la linea 1 junto con test

})



//
//LESSON 6: Extracting Values

test('Extracting Values', async ({page}) => {
   
    //Single test value - Este ejemplo verifica que elboton diga Submit
    const basicForm = page.locator('nb-card').filter({hasText: "Basic Form"})
    const buttonText = await basicForm.locator('button').textContent()   //textContent extrae el texto del elemento y lo devuelve
    expect(buttonText).toEqual("Submit")


    //All test values / Este ejemplo verifica que una de las opciones de radio button sea Option 1
    const allRadioButtons = await page.locator('nb-radio').allTextContents() //allTextContens toma el texto de todas las coincidencias y las guarda en un array
    expect(allRadioButtons).toContain("Option 1") //toContain busca en el arreglo 


    //Input value - Este ejemplo ingresa un valor en un campo de texto, lo recupera y lo compara
    const emailField = basicForm.getByRole('textbox', {name: "Email"})
    await emailField.fill('test@test.com')
    const emailValue = await emailField.inputValue()
    expect(emailValue).toEqual('test@test.com')


    //Argument value - Este test verifica que el artibuto placeholder del input sea realmente Email
    const placeholderValue = await emailField.getAttribute('placeholder')
    expect(placeholderValue).toEqual('Email')
})




//
//LESSON 7: Assertions (Afirmaciones)

test('Assertions', async ({page}) => {
    const basicFormButton = page.locator('nb-card').filter({hasText: "Basic Form"}).locator('button')

    //General Assertions: Se ejecutan secuancialmente cuando llega< la linea de codigo
    const value = 5
    expect(value).toEqual(5)  //podemos ver la lista en expected, solo las generales

    const textButton = await basicFormButton.textContent()
    expect(textButton).toEqual("Submit")

    //Locator Assertions: estan ligadas al elemento html. Los metodos esperan hasta 5seg para que el elemento este disponible
    await expect(basicFormButton).toHaveText('Submit')

    //Soft Assertion - El test puede continuar aunque la assertion haya fallado
    await expect.soft(basicFormButton).toHaveText('Submit123') //falla
    await basicFormButton.click()
})






