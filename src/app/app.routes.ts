import { Routes } from '@angular/router';
import { AdminPanel } from './components/admin-panel/admin-panel';
//import { Login } from './login/login';
import { Inicio } from './components/inicio/inicio';
import { Grupo01 } from './components/grupo01/grupo01';
import { Porcinos } from './components/porcinos/porcinos';

export const routes: Routes = [
    
    {
        path:'Bienestar-animal',
        component:AdminPanel,
        
        children:[
            {path:'',redirectTo:'inicio',pathMatch:'full'},
            { path: 'inicio', component: Inicio },
            { path: 'grupo01', component: Grupo01 },
            { path: 'porcinos', component: Porcinos },
        ]
    },
    { path: '**', redirectTo: 'Bienestar-animal', pathMatch: 'full' }
    
];

