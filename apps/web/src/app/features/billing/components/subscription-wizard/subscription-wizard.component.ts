
import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Component({
  selector: 'app-subscription-wizard',
  standalone: false,
  templateUrl: './subscription-wizard.component.html',
  styleUrls: ['./subscription-wizard.component.scss'],
})
export class SubscriptionWizardComponent {
  private httpClient = inject(HttpClient);
  
  apiLoaded: Observable<boolean> = this.httpClient.jsonp('https://maps.googleapis.com/maps/api/js?key=AIzaSyD2J1aOd_xNoh9_9oy0tq1YKa_CywPdJj4', 'callback')
    .pipe(
      map(() => true),
      catchError(() => of(false)),
    );

  // Center map on Sana'a, Yemen
  center: google.maps.LatLngLiteral = { lat: 15.3694, lng: 44.1910 };
  zoom = 12;
  markerPosition?: google.maps.LatLngLiteral;
  
  mapOptions: google.maps.MapOptions = {
    mapTypeId: 'roadmap',
    zoomControl: true,
    scrollwheel: true,
    disableDoubleClickZoom: true,
    maxZoom: 20,
    minZoom: 8,
  };

  onMapClick(event: google.maps.MapMouseEvent) {
    if (event.latLng) {
      this.markerPosition = event.latLng.toJSON();
    }
  }

  currentStep = 1;
  steps = [
    { title: 'Customer Info', icon: 'pi-user' },
    { title: 'Location', icon: 'pi-map-marker' },
    { title: 'Service Details', icon: 'pi-bolt' },
    { title: 'Review', icon: 'pi-check' },
  ];

  nextStep() {
    if (this.currentStep < this.steps.length) {
      this.currentStep++;
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }
}
