import { Locator, Page } from "@playwright/test"
import { HelperBase } from "./helperBase"

export class NavigationPage extends HelperBase {  //clase lleva export para ser importada en otros archivos
    
    //readonly page: Page → NO SE NECESITA; ya existe un page en HelpBase
    //readonly formLayoutsMenuItem: Locator  //una buena practicas de Playwright es que los locators se encuentren afuera d elos metodos
    //readonly datePickerMenuItem: Locator   //sin embargo, esto puede volverse malo, ya que tendremos muchos locators en esta parte del codigo y en el constructor
    //readonly smartTableMenuItem: Locator   //ademas, los locators de los metodos privados no pueden ir en la parte del constructor
    //readonly toastrMenuItem: Locator       //se puede elegir que hacer, si utilizar locators en metodos o no
    //readonly tooltipMenuItem: Locator


    constructor(page: Page){  //declaracion de variables en TS → nombre: Tipo
        super(page)
        //this.formLayoutsMenuItem = page.getByText("Form Layouts")
        //this.datePickerMenuItem = page.getByText("Datepicker")
        //this.smartTableMenuItem = page.getByText("Smart Table")
        //this.toastrMenuItem = page.getByText("Toastr")
        //this.tooltipMenuItem = page.getByText("Tooltip")
    }

    async formLayoutsPage(){
        await this.selectGroupMenuItem('Forms')
        await this.page.getByText("Form Layouts").click()
        await this.waitForNumberOfSeconds(1)
    }

    async datepickerPage(){
        await this.selectGroupMenuItem('Forms')
        await this.page.getByText("Datepicker").click()
        await this.waitForNumberOfSeconds(1)
    }

    async smartTablePage(){
        await this.selectGroupMenuItem('Tables & Data')
        await this.page.getByText("Smart Table").click()
        await this.waitForNumberOfSeconds(1)
    }

    async toastrPage(){
        await this.selectGroupMenuItem('Modal & Overlays')
        await this.page.getByText("Toastr").click()
        await this.waitForNumberOfSeconds(1)
    }

    async tooltipPage(){
        await this.selectGroupMenuItem('Modal & Overlays')
        await this.page.getByText("Tooltip").click()
        await this.waitForNumberOfSeconds(1)
    }


    private async selectGroupMenuItem(groupItemTitle: string){  
        const groupMenuItem = this.page.getByTitle(groupItemTitle)
        const expandedState = await groupMenuItem.getAttribute('aria-expanded') //aria-expanded es el atributo del elemento html (grupo de items) que se desea desplegar
        if(expandedState == "false") //si el grupo del menu a desplegar esta colapsado, desplegar.
            await groupMenuItem.click()
        // Si ya estaba desplegado, no hacer nada

    }
}