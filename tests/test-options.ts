import {test as base} from '@playwright/test'
import { PageManager } from './page-objects/pageManager'

export type TestOptions = {
    globalsQAurl: string  //url que se usa en drag and drop
    formLayoutsPage: string
    pageManager: PageManager
}

export const test = base.extend<TestOptions>({
    //de esta manera, podemos agregar la variable globalsQAurl al archivo de configuracion
    //con esta clase, el archivo de configuracion puede agregar un ambiente distinto (globalsQA de drag and drop) 
    // al de los ambientes de la app default (baseURL, pw-practice-app)
    globalsQAurl: ['', {option: true}], //esos son los valores por defecto de la variable



    //FIXTURE - son los argumentos de async, por ejemplo page
    //playwright empieza a cargar los fixtures incluso antes que el browser, de manera que los tests que usen fixtures seran mas rapidos que los que no
    
    formLayoutsPage: [async ({page}, use) => {
        await page.goto('/')
        await page.getByText("Forms").click() 
        await page.getByText("Form Layouts").click()
        await use('') //este metodo activa la funcion
    }, {auto: true}], //auto true permite que formLayoutsPage scorra incluso antes que los beforeEach


    pageManager: async ({page, formLayoutsPage}, use) => { //pageManager inicializa a formLayoutsPage
        const pm = new PageManager(page)
        await use(pm)
    }
})




