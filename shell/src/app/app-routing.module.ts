import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/module-federation'

const routes: Routes = [
  {
    path:'mfe',
    loadComponent: () => 
      //lazy loading
      loadRemoteModule({
        type:'module',
        remoteEntry:'http://localhost:4202/remoteEntry.js',
        exposedModule: './remote'
      }).then(m => m.AppComponent)
  },
  {
    path: 'dashboard',
    loadChildren: () =>
      loadRemoteModule({
        type: 'module',
        remoteEntry: 'http://localhost:4202/remoteEntry.js',
        exposedModule: './module'
      }).then(m => m.DashboardModule)
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
