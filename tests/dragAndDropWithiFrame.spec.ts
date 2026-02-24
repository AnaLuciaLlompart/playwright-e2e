import {expect} from "@playwright/test"
import {test} from './test-options'  //se importa test desde test-options y no playwright porque test-options agrega opciones (globalQAurl en config)

test('Drag and Drop with iframe', async ({page, globalsQAurl}) => {  //un iframe es un elemento que embebe una pagina web dentro de otra pagina web
    await page.goto(globalsQAurl, {
        waitUntil: 'domcontentloaded',
        timeout: 60_000,
    });
    
    const frame = page.frameLocator('[rel-title="Photo Manager"] iframe')
    await frame.locator('li', {hasText: "High Tatras 2"}).dragTo(frame.locator('#trash'))  //dragTo() simula draggear el elemento hacia el locator del argumento


    //More precise control
    await frame.locator('li', {hasText: "High Tatras 4"}).hover()
    await page.mouse.down()
    await frame.locator("#trash").hover()
    await page.mouse.up()

    await expect(frame.locator('#trash li h5')).toHaveText(["High Tatras 2", "High Tatras 4"])

})