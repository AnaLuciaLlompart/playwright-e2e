import {test, expect} from "@playwright/test"

test.beforeEach(async ({page}, testInfo) => { 
    await page.goto("/")   //toma la URL base del archivo de config 
})


test.describe('Form Layouts page', () => {

    test.describe.configure({retries : 2}) //estos dos tests se rety 2 veces (pisa el valor en laywright config)
    test.describe.configure({mode: 'serial'}) //los dos tests se ejecutaran uno por uno. si el primero de la serie falla, el siguiente no se ejecuta

    test.beforeEach( async ({page}) => {
        await page.getByText("Forms").click() 
        await page.getByText("Form Layouts").click()
    })


    test('Input fields', async ({page}, testInfo) => {
        
        if(testInfo.retry){
            //do something
        }

        const usingTheGridEmailInput = page.locator('nb-card', {hasText: "Using the Grid"}).getByRole('textbox', {name: "Email"})
        
        await usingTheGridEmailInput.fill("test@test.com")  //ingresa texto por el input
        await usingTheGridEmailInput.clear()  //vacia el input, se debe hacer estas 2 cosas en lineas separadas
        await usingTheGridEmailInput.pressSequentially('ana@ana.com', {delay: 500}) //permite ver como el usuario va tipeando en el input (0.5s por tecla)

        //Generic Assertion
        const inputValue = await usingTheGridEmailInput.inputValue()  //inputValue() extrae el texto del input
        expect(inputValue).toEqual('ana@ana.com')

        //Locator Assertion
        await expect(usingTheGridEmailInput).toHaveValue('ana@ana.com')  //toHaveText() NO funciona con input

    })



    test('Radio Buttons', async ({page}) => {
        const usingTheGridForm = page.locator('nb-card', {hasText: "Using the Grid"})
        
        //Metodos para clickear un radio button
        await usingTheGridForm.getByLabel('Option 1').check({force: true})  //check() es un metodo que clickea el radio button. Si esta visually-hidden no se encuentra (por eso se lo fuerza)
        await usingTheGridForm.getByRole('radio', {name: "Option 1"}).check({force: true})

        //Checkear el estado del boton
        const radioStatus = await usingTheGridForm.getByRole('radio', {name: "Option 1"}).isChecked() //isChecked determina si gue clickeado
        expect(radioStatus).toBeTruthy() //general assertion
        await expect(await usingTheGridForm.getByRole('radio', {name: "Option 1"})).toBeChecked()//locator assertion

        //Ahora clickeamos la Option 2. Luego, la Option 1 deberia no estar clickeada
        await usingTheGridForm.getByRole('radio', {name: "Option 2"}).check({force: true})
        expect(await usingTheGridForm.getByRole('radio', {name: "Option 1"}).isChecked()).toBeFalsy()
        expect(await usingTheGridForm.getByRole('radio', {name: "Option 2"}).isChecked()).toBeTruthy()
    })

})


test('Checkboxes', async ({page}) => {  //este test va separado de la suite porque esta en otro sector de la aplicacion
    await page.getByText("Modal & Overlays").click() 
    await page.getByText("Toastr").click()

    await page.getByRole('checkbox', {name: 'Hide on click'}).click({force: true})
    await page.getByRole('checkbox', {name: 'Hide on click'}).check({force: true}) //a diferencia de click, check no "descheckea" el box si este ya estaba checkeado
    await page.getByRole('checkbox', {name: 'Hide on click'}).uncheck({force: true})//este metodo solo uncheckea, si ya estaba unchekeado no hace nada

    const allBoxes = await page.getByRole('checkbox')
    for(const box of await allBoxes.all()){  //allBoxes es una lista, no un arreglo para iterar. Para convertirlo en arreglo, usamos all()
        await box.check({force: true})
        expect(await box.isChecked()).toBeTruthy()
    }
})


test('Lists and Dropdowns', async ({page}) => {
    const dropdownMenu = await page.locator('ngx-header nb-select')
    await dropdownMenu.click()

    //Lists es el parent de los Listsitem
    page.getByRole('list') //se puede usar cuando la lista tiene un tag UL (si o si, no sirve otro tipo de tag)
    page.getByRole('listitem') ///se puede usar cuando la lista tiene un tag LI

    //Buscamos todas las opciones de la lista
    //const optionList = page.getByRole('list').locator('nb-option')
    const optionList = page.locator('nb-option-list nb-option') //lista que aparece al seleccionar dropdown
    await expect(optionList).toHaveText(["Light", "Dark", "Cosmic", "Corporate"])
    
    //Clickeamos una opcion y verificamos que se cambio el tema de fondo de la aplicacion
    await  optionList.filter({hasText: "Cosmic"}).click()
    const header = page.locator('nb-layout-header')
    await expect(header).toHaveCSS('background-color', 'rgb(50, 50, 89)')


    //Ahora verificamos que todos los temas terngan el color correspondiente
    //Creamos un objeto con todos los valores posibles
    const colors = {
        "Light": 'rgb(255, 255, 255)',
        "Dark": 'rgb(34, 43, 69)',
        "Cosmic": 'rgb(50, 50, 89)',
        "Corporate": 'rgb(255, 255, 255)'
    }

    await dropdownMenu.click()
    
    for(const color in colors){
        await optionList.filter({hasText: color}).click()
        await expect(header).toHaveCSS('background-color', colors[color])

        if(color != "Corporate")
            await dropdownMenu.click()
    }

})



//Tooltips: son los mensajes que aparecen cuando hover a un boton
//Son dificiles de automatizar porque es dificl de encontrar el tooltip en inspect
//Para encontrarlos, vamos a Sources en inpect y hacemos F8 para congelar al browser, este entra en modo debug

test('Tooltips', async ({page}) => {
    await page.getByText("Modal & Overlays").click() 
    await page.getByText("Tooltip").click()

    const tooltipCard = page.locator('nb-card', {hasText: "Tooltip Placements"})
    await tooltipCard.getByRole('button', {name: "Top"}).hover()

    page.getByRole('tooltip') //funciona solo si tenemos un tooltip con rol tooltip en la pagina (no funciona en este ejemplo)
    const tooltip = await page.locator('nb-tooltip').textContent()
    expect(tooltip).toEqual("This is a tooltip")
})



//Dialog box: son mensajeas que aparecen cuando se presiona un boton, pueden ser informativos o de alerta (por ejemplo)
//Es importante distinguir el dialog box del browser (por ejemplo un alert) del dialog box de la propia pagina web
//Los dialog box de la propia pagina si pueden ser inspeccionados como cualquier otro elemento, los del browser no

test('Dialog Box', async ({page}) => {
    await page.getByText("Tables & Data").click() 
    await page.getByText("Smart Table").click()

    //Queremos probar los dialogs del browser
    //debido a que playwright no puestra los dialogs en el test, generamos un listener
    page.on('dialog', dialog => {
        expect(dialog.message()).toEqual('Are you sure you want to delete?')
        dialog.accept()
    })

    await page.getByRole('table').locator('tr', {hasText: "mdo@gmail.com"}).locator('.nb-trash').click()  //nb-trash es una clase, no un tag. Por eso lleva el . al inicio
    await expect(page.locator('table tr').first()).not.toHaveText("mdo@gmail.com") //una vez borrado el primer elemento, chequeamos que el nuevo primer elemento (segundo originlmente) no tenga los datos del elemento borrado

})




test('Web Tables', async ({page}) => {
    await page.getByText("Tables & Data").click() 
    await page.getByText("Smart Table").click()


    //1. Get the row by any text in this row (el unique identifier de la row es el email)
    const targetRow = page.getByRole('row', {name: "twitter@outlook.com"})
    await targetRow.locator('.nb-edit').click()  //click en el boton de editar

        //cuando la pagina esta en modo normal, el texto que vemos en la tabla es el nombre de la celda
        //cuando la tabla entra en modo edicion, las celdas se convierten en inputs, y el texto en una propiedad
        //por lo tanto, el locator targetRow no nos sirve para el modo edicion
    
    await page.locator('input-editor').getByPlaceholder('Age'). clear() //borramos el valor anterior
    await page.locator('input-editor').getByPlaceholder('Age'). fill("35") //insertamos un nuevo valor
    await page.locator('.nb-checkmark').click() //guardamos los cambios



    //2. Get the row based on the value inthe specific column (util si en una fila se repite el mismo valor: por ejemplo un ID y edad)
    await page.locator('.ng2-smart-pagination-nav').getByText("2").click()
    const targetRowByID = page.getByRole('row', {name: "11"}).filter({has: page.locator('td').nth(1).getByText('11')}) 
        //'td' devuelve todas las columnas para las 2 filas enocntradas. nth devuelve la segunda columna de las dos filas (ID). Toda la linea devuelve la columna que tiene el texto "11" en la segunda columna (ID)
    
    await targetRowByID.locator('.nb-edit').click() //click en el boton de editar
    await page.locator('input-editor').getByPlaceholder('E-mail'). clear() //borramos el valor anterior
    await page.locator('input-editor').getByPlaceholder('E-mail'). fill("ana@gmail.com") //insertamos un nuevo valor
    await page.locator('.nb-checkmark').click() //guardamos los cambios
    await expect(targetRowByID.locator('td').nth(5)).toHaveText("ana@gmail.com")



    //3. Test filter of the table - Filtramos por edad
    const ages = ["20", "30", "40", "200"]
    for(let age of ages){
        await page.locator('input-filter').getByPlaceholder('Age').clear()
        await page.locator('input-filter').getByPlaceholder('Age').fill(age)
        await page.waitForTimeout(500)  //espedamos debido a que la busqueda es mas lenta que playwright
        const ageRows = page.locator('tbody tr') //todas las filas

        for(let row of await ageRows.all()){
            const cellvalue = await row.locator('td').last().textContent()

            if(age == "200"){
                expect(await page.getByRole('table').textContent()).toContain('No data found')
            }else{
                expect(cellvalue).toEqual(age)
            }
        }
    }

})



test('Datepicker', async ({page}) => {
    await page.getByText("Forms").click() 
    await page.getByText("Datepicker").click()

    const calendarInputField = page.getByPlaceholder('Form Picker')
    await calendarInputField.click()

    //al selecciona un dia del calendario, se debe especificar el mes dentro de la figura
    //por ejemplo, en el calendario que muestra 5 semanas (lun a dom) hay dias del mes anterior
    //si por ejemplo queremos seleccionar el 1 o el 30 del mes actual, el 1 o 30 de otro mes puede aparecer
    //por eso, es importante ver que clase tiene cada elemento (dia) del calendario

    //1. Esta forma de encontrar la fecha no es la mas indicada, ya que esta harcodeada
    //await page.locator('[class="day-cell ng-star-inserted"]').getByText('1', {exact: true}).click() //getByText() busca coincidencia parcial (devuelve 10, 11, 12, 13 etc). Por eso agregamos exact
    //await expect(calendarInputField).toHaveValue('Feb 1, 2026')


    //2. Formas mas correctas de trabajar con fechas:
    //https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Date
    
    let date = new Date()               
    date.setDate(date.getDate() + 14) //de aca a 2 semanas (ojo: puede haber cambiado el mes y/o año, ver expectedMonthAndYear)

    const expectedDate = date.getDate().toString()
    const expectedMonthShort = date.toLocaleString('En-US', {month: 'short'})
    const expectedMonthLong = date.toLocaleString('En-US', {month: 'long'})
    const expectedYear = date.getFullYear()
    const dateToAssert = `${expectedMonthShort} ${expectedDate}, ${expectedYear}` //fecha que se muestra en el input al seleccionar un dia

    //Control de cambio de mes/año
    let appCalendarMonthAndYear = await page.locator('nb-calendar-view-mode').textContent() //este es el mes y año que muestra la pagina (ej: "JUNE, 2026" en la foto del calendario de la app, " June 2026 " en el nombre del elemento web)
    const expectedMonthAndYear = ` ${expectedMonthLong} ${expectedYear} ` //este es el mes y año que se obtiene al sumar 14 dias desde la fecha actual (sigue el formato " June 2026 ")
    
    while(!appCalendarMonthAndYear.includes(expectedMonthAndYear)){ //mientras que el mes-año mostrado en el calendario no sea el mes-año deseado (14 dias posteriores a hoy), presionar next month
        await page.locator('nb-calendar-pageable-navigation [data-name="chevron-right"]').click() //este locator es padre → hijo
        appCalendarMonthAndYear = await page.locator('nb-calendar-view-mode').textContent() //actualizamos el valor del calendario (ahora si coinciden)
    }//utilizamos un while porque podemos avanzar varios meses (por ejemplo, de aca a 200 dias en vez de 14)

    await page.locator('[class="day-cell ng-star-inserted"]').getByText(expectedDate, {exact: true}).click()
    
    await expect(calendarInputField).toHaveValue(dateToAssert)

})




test('Sliders', async ({page}) => {
    
    //1. Update atributte
    //Cuando movemos el slider (se encuentra en el inicio yvtiene forma de rueda, como un velocimetro), los apributos cx y cy se modifican
    //Modificamos dichos atributos
    //Este metodo modifica el atributo del slider y lo actualiza, pero no muestra como la persona interactua con el (moviendo el slider)
    
    const tempGauge = page.locator('[tabtitle="Temperature"] ngx-temperature-dragger circle')
    await tempGauge.evaluate( node => {
        node.setAttribute('cx', '232.63098833543773') //asi modificamos argumentos, dentro de una funcion
        node.setAttribute('cy', '232.63098833543773') 
    })
    await tempGauge.click() //si no "despertamos" al elemento, la UI se la app se rompe. De esta manera se "actualiza"
    

    //2. Mouse movement
    //Debemos seleccionar un area (boxp or donde se detectara el movimiento del mouse (no exclusivamente el slider)
    const tempBox = page.locator('[tabtitle="Temperature"] ngx-temperature-dragger ')
    await tempBox.scrollIntoViewIfNeeded() //este metodo se asegura que todo el box se muestre en la pantalla
    
    const box = await tempBox.boundingBox()  //VER DIAPOSITIVAS: Bounding Box
    const x = box.x + box.width/2  //movemos el origend e coordenadas del box de la esquina superior izquierda al centro
    const y = box.y + box.height/2
    await page.mouse.move(x, y) //mover el mouse al origen de coordenadas
    await page.mouse.down() //mantenemos presionado el click izquierdo
    await page.mouse.move(x-100, y) //me muevo horizontalmente 100 pixeles
    await page.mouse.move(x+100, y+100)
    await page.mouse.up() //dejamos de presionar el click izquierdo
    await expect(tempBox).toContainText('16')

})



