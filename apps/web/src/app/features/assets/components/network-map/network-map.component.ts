import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GoogleMapsModule } from '@angular/google-maps';
import { HttpClient, HttpClientJsonpModule, HttpClientModule } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';
import { catchError, map, of, Observable } from 'rxjs';

@Component({
  selector: 'app-network-map',
  standalone: true,
  imports: [CommonModule, GoogleMapsModule, TranslateModule, HttpClientModule, HttpClientJsonpModule],
  templateUrl: './network-map.component.html',
  styleUrls: ['./network-map.component.scss']
})
export class NetworkMapComponent implements OnInit {
  private httpClient = inject(HttpClient);
  
  apiLoaded: Observable<boolean> = this.httpClient.jsonp('https://maps.googleapis.com/maps/api/js?key=AIzaSyD2J1aOd_xNoh9_9oy0tq1YKa_CywPdJj4', 'callback')
    .pipe(
      map(() => true),
      catchError(() => of(false)),
    );

  // Center map on a default location (e.g., Sana'a, Yemen as implied by context or generic city)
  center: google.maps.LatLngLiteral = { lat: 15.3694, lng: 44.1910 };
  zoom = 14;
  
  mapOptions: google.maps.MapOptions = {
    mapTypeId: 'roadmap',
    zoomControl: true,
    scrollwheel: true,
    disableDoubleClickZoom: true,
    maxZoom: 20,
    minZoom: 8,
  };

  nodes: any[] = [];
  cables: any[] = [];
  
  // Enhanced Mock Assets
  assets: any[] = [
    {
      id: 'A001',
      title: 'Main Substation Alpha',
      position: { lat: 15.3694, lng: 44.1910 },
      type: 'SUBSTATION',
      status: 'OPERATIONAL',
      icon: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png'
    },
    {
      id: 'A002',
      title: 'Distribution Box 12',
      position: { lat: 15.3720, lng: 44.1950 },
      type: 'DISTRIBUTION_BOX',
      status: 'WARNING',
      icon: 'http://maps.google.com/mapfiles/ms/icons/yellow-dot.png' 
    },
    {
      id: 'A003',
      title: 'Solar Farm B',
      position: { lat: 15.3650, lng: 44.1880 },
      type: 'SOLAR_PANEL',
      status: 'OPERATIONAL',
      icon: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'
    },
    {
      id: 'A004',
      title: 'Consumer Point C-45',
      position: { lat: 15.3750, lng: 44.1900 },
      type: 'CONSUMER',
      status: 'OFFLINE',
       icon: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png'
    }
  ];

  // Enhanced Mock Cables (Polylines)
  cableNetworks: any[] = [
    {
      path: [
        { lat: 15.3694, lng: 44.1910 }, // From A001
        { lat: 15.3720, lng: 44.1950 }  // To A002
      ],
      options: { 
        strokeColor: '#FF0000', 
        strokeOpacity: 1.0, 
        strokeWeight: 2 
      },
      status: 'HIGH_VOLTAGE'
    },
     {
      path: [
        { lat: 15.3694, lng: 44.1910 }, // From A001
        { lat: 15.3650, lng: 44.1880 }  // To A003
      ],
      options: { 
        strokeColor: '#228B22', 
        strokeOpacity: 1.0, 
        strokeWeight: 2,
        icons: [{
          icon: {path: 'FORWARD_CLOSED_ARROW'},
          offset: '100%'
        }]
      },
       status: 'RENEWABLE_LINK'
    },
    {
      path: [
         { lat: 15.3720, lng: 44.1950 },  // From A002
         { lat: 15.3750, lng: 44.1900 }   // To A004
      ],
      options: { 
        strokeColor: '#0000FF', 
        strokeOpacity: 0.8, 
        strokeWeight: 1 
      },
      status: 'CONSUMER_LINE'
    }
  ];


  ngOnInit(): void {
    // Sync legacy nodes/cables structures if needed for list view, 
    // but the map will use 'assets' and 'cableNetworks'
    this.nodes = this.assets;
    this.cables = this.cableNetworks;
  }
}
