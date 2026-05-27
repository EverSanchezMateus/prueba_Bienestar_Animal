import { Routes } from '@angular/router';
import { AdminPanel } from './components/admin-panel/admin-panel';
//import { Login } from './login/login';
import { Inicio } from './components/inicio/inicio';
import { GolondrinasComponent } from './components/golondrinas/golondrinas';
import { provideAnimations } from '@angular/platform-browser/animations';




export const routes: Routes = [
    
    {
        path:'Bienestar-animal',
        component:AdminPanel,
        
        children:[
            {path:'',redirectTo:'inicio',pathMatch:'full'},
            { path: 'inicio', component: Inicio },
            { path: 'golondrinas', component: GolondrinasComponent },

        ]
    },
    { path: '**', redirectTo: 'Bienestar-animal', pathMatch: 'full' }


];      

