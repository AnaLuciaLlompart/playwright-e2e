import { Page, expect } from "@playwright/test"
import { HelperBase } from "./helperBase"

export class DatepickerPage extends HelperBase{

    constructor(page: Page){
        super(page)
    }


    /** Este metodo permite encontrar la fecha que sera en hoy + numberOfDaysFromToday
     * 
     * @param numberOfDaysFromTOday 
     */
    async selectCommonDatePickerDateFromToday(numberOfDaysFromToday: number){
        const calendarInputField = this.page.getByPlaceholder('Form Picker') //datepoicker comun
        await calendarInputField.click()
        
        const dateToAssert = await this.selectDateInTheCalendar(numberOfDaysFromToday)
        await expect(calendarInputField).toHaveValue(dateToAssert)
        
    }



    async selectDatepikerWithRangeFromToday(startDayFromToday: number, endDatFromTOday: number){
        const calendarInputField = this.page.getByPlaceholder('Range Picker') //datepicker con rango de 2 fechas
        await calendarInputField.click()
        
        const dateToAssertStart = await this.selectDateInTheCalendar(startDayFromToday)
        const dateToAssertEnd = await this.selectDateInTheCalendar(endDatFromTOday)
        const rangeDate = `${dateToAssertStart} - ${dateToAssertEnd}`
        
        await expect(calendarInputField).toHaveValue(rangeDate)
    }



    private async selectDateInTheCalendar(numberOfDaysFromToday: number){ //ver comentarios del codigo de este metodo en UIComponents.spec.ts
        let date = new Date()               
        date.setDate(date.getDate() + numberOfDaysFromToday) 
        
        const expectedDate = date.getDate().toString()
        const expectedMonthShort = date.toLocaleString('En-US', {month: 'short'})
        const expectedMonthLong = date.toLocaleString('En-US', {month: 'long'})
        const expectedYear = date.getFullYear()
        const dateToAssert = `${expectedMonthShort} ${expectedDate}, ${expectedYear}` 
        
        //Control de cambio de mes/año
        let appCalendarMonthAndYear = await this.page.locator('nb-calendar-view-mode').textContent() 
        const expectedMonthAndYear = ` ${expectedMonthLong} ${expectedYear} `
        
        while(!appCalendarMonthAndYear.includes(expectedMonthAndYear)){ 
            await this.page.locator('nb-calendar-pageable-navigation [data-name="chevron-right"]').click() 
            appCalendarMonthAndYear = await this.page.locator('nb-calendar-view-mode').textContent() 
        }
        
        await this.page.locator('.day-cell.ng-star-inserted:not(.bounding-month)').getByText(expectedDate, {exact: true}).click()

        return dateToAssert
    }

}