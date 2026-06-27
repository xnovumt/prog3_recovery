import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

declare interface RouteInfo {
    path: string;
    title: string;
    icon: string;
    class: string;
}
export const ROUTES: RouteInfo[] = [
  { path: '/dashboard',    title: 'Dashboard',      icon: 'ni ni-tv-2 text-primary',           class: '' },
  { path: '/construction', title: 'Obras',          icon: 'ni ni-bullet-list-67 text-success',  class: '' },
  { path: '/machinery',    title: 'Maquinaria',     icon: 'ni ni-settings-gear-65 text-blue',   class: '' },
  { path: '/operario',     title: 'Operarios',      icon: 'ni ni-single-02 text-yellow',        class: '' },
  { path: '/service',      title: 'Servicios',      icon: 'ni ni-calendar-grid-58 text-info',   class: '' },
  { path: '/maintenance',  title: 'Mantenimiento',  icon: 'ni ni-support-16 text-orange',       class: '' },
  { path: '/gps',          title: 'GPS Maquinaria', icon: 'ni ni-pin-3 text-red',               class: '' },
  { path: '/chats',        title: 'Chats',          icon: 'ni ni-bell-55 text-warning',         class: '' },
  { path: '/novelty',      title: 'Novedades',      icon: 'ni ni-planet text-orange',           class: '' },
  { path: '/factura',      title: 'Facturas',       icon: 'fas fa-file-alt text-success',       class: '' },
];

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {

  public menuItems: any[];
  public isCollapsed = true;

  constructor(private router: Router) { }

  ngOnInit() {
    this.menuItems = ROUTES.filter(menuItem => menuItem);
    this.router.events.subscribe((event) => {
      this.isCollapsed = true;
   });
  }
}
