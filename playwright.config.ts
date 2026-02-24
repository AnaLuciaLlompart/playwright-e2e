import { defineConfig, devices } from '@playwright/test';
import type { TestOptions } from './tests/test-options';

//-----------SECCION GLOBAL-----------------
require('dotenv').config() //agregamos esta linea por el archivo .env

export default defineConfig<TestOptions>({
  
  //VER autowaiting.spec.ts
  timeout: 40000, 
  globalTimeout: 60000,
  expect:{
    timeout: 2000  //el defecto es 5000
  },
  
  //VER: Parallel Execution en Advenced section
  fullyParallel: true,  //true = MAS DE UN WORKER ----- false = UN SOLO WORKER ----- (VER DIAPOSITIVAS DE RETRY) ---- 
  retries: 1, //----SE REINTENTA 1 VEZ-------
  workers: process.env.CI ? 1 : undefined, //un WORKER es una isntancia de browser, se crea uno por spec file
  
  //el reporter es el tipo de resultado de test que se entrega
  //html es el brwser (es el que usamos este curso)
  //json es un json, se puede indicar una ruta
  //allure (buscar info en internet/ia)
  reporter: [
    ['json', {outpurFile: 'test-results/jsonReport.json'}],
    ['junit', {outpurFile: 'test-results/junitReport.xml'}],
    ['html']
  ],
  

  use: {
    globalsQAurl: 'https://www.globalsqa.com/demo-site/draganddrop/',
    baseURL: process.env.DEV === '1' ? 'http://localhost:4200-dev/' //$env:DEV=1 npx playwright test pageObjects.spec.ts --project=chromuim  
          : process.env.STAGING === '1' ? 'http://localhost:4200-staging/'
          : 'http://localhost:4200/',

    trace: 'on-first-retry',
    
    //VER autowaiting.spec.ts
    actionTimeout: 20000,
    navigationTimeout: 25000,
  

    video: { //los videos no se graban si los tets se orren con el play de vscode. Hay que usar platwright
      mode: 'off',
      size: {width: 1920, height: 1080} //los videos se guardan en la carpeta de test-results, o en la web de playwright
    }           
  },
  



//-----------SECCION DE PROYECTOS-----------------

  projects: [  //los proyectos no solo se refieren a los browsers, pueden referirse a ambientes o a grupo de tsts en general
    {
      name: 'dev',  //AMBIENTE DE DEV
      use: { 
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:4200-dev/' //url ejemplo
      },
    },

    {
      name: 'staging',  ////AMBIENTE DE STAGING
      use: { 
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:4200-staging/' //url ejemplo
      },
    },

    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      fullyParallel: true, //puede ser falso tambien, para este browser en particular
    },

    {
      name: 'firefox',
      use: { browserName: 'firefox' },
    },

    { //todo lo que se ve en la configuracion general de la aplicacion se puede configurar para un proyecto en particular
      name: 'pageObjectFullScreen',
      testMatch: 'pageObjects.specs.ts',  //testMatch son los tets que se ejecutaran
      use: {
        browserName: 'chromium',
        video: { 
          mode: 'off',
          size: {width: 1920, height: 1080}
        },
        viewport: {width: 1920, height: 1080} //tamaño del browser al correr los tests
      }
    },

    {
      name: 'mobile',
      testMatch: 'testMobile.spec.ts',
      use: {
        ...devices['iPhone 15 Pro Max'] //devices[' '] ya tiene muchas opciones de dispositivos
        //otra manera es usar por ejemplo viewport: {width: 400, height: 800}
      }
    }
  ],

  webServer: { ///SUPER UTIL!!!!! SI ME OLVIDO DE LEVANTAR EL SERVIDOR DE LA APP, LO HACE SOLO (y lo cierra al finalizar el test)
    command: 'npm run start',
    url: 'http://localhost:4200/'
  }

});
