import { Component, AfterViewInit, ElementRef, ViewChild, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import * as L from 'leaflet';
import '../utils/leaflet-icon-fix';
import { ActivityService } from '../services/activity.service';
import { Sport, SPORTS, Difficulty, DIFFICULTIES, Visibility, VISIBILITIES } from '../models/interfaces';

const CAPE_TOWN: L.LatLngTuple = [-33.9249, 18.4241];

@Component({
  selector: 'app-activity-create',
  imports: [FormsModule, RouterLink, DecimalPipe],
  templateUrl: './activity-create.html',
  styleUrl: './activity-create.scss',
})
export class ActivityCreate implements AfterViewInit {
  sports = SPORTS;
  difficulties = DIFFICULTIES;
  visibilities = VISIBILITIES;

  sport: Sport = 'trail-run';
  title = '';
  description = '';
  dateTime = '';
  location = '';
  city = '';
  paceEffort = '';
  maxParticipants: number | null = null;
  distanceKm: number | null = null;
  durationMinutes: number | null = null;
  difficulty: Difficulty | '' = '';
  equipment = '';
  price: number | null = null;
  visibility: Visibility = 'open';

  lat: number | null = null;
  lng: number | null = null;

  loading = signal(false);
  error = signal('');

  @ViewChild('createMapEl') createMapEl?: ElementRef<HTMLDivElement>;
  private map?: L.Map;
  private marker?: L.Marker;

  constructor(private activityService: ActivityService, private router: Router) {}

  ngAfterViewInit() {
    if (!this.createMapEl) return;
    this.map = L.map(this.createMapEl.nativeElement).setView(CAPE_TOWN, 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(this.map);

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.lat = e.latlng.lat;
      this.lng = e.latlng.lng;
      if (this.marker) {
        this.marker.setLatLng(e.latlng);
      } else {
        this.marker = L.marker(e.latlng).addTo(this.map!);
      }
    });
  }

  clearPin() {
    this.lat = null;
    this.lng = null;
    if (this.marker) {
      this.marker.remove();
      this.marker = undefined;
    }
  }

  submit() {
    if (!this.title || !this.dateTime || !this.location || !this.city) {
      this.error.set('Title, date/time, location, and city are required.');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.activityService
      .createActivity({
        sport: this.sport,
        title: this.title.trim(),
        description: this.description.trim(),
        dateTime: new Date(this.dateTime).toISOString(),
        location: this.location.trim(),
        city: this.city.trim(),
        paceEffort: this.paceEffort.trim(),
        maxParticipants: this.maxParticipants ?? undefined,
        distanceKm: this.distanceKm ?? undefined,
        durationMinutes: this.durationMinutes ?? undefined,
        difficulty: this.difficulty || undefined,
        equipment: this.equipment.trim() || undefined,
        price: this.price ?? undefined,
        visibility: this.visibility,
        lat: this.lat ?? undefined,
        lng: this.lng ?? undefined,
      })
      .subscribe({
        next: activity => this.router.navigate(['/activities', activity._id]),
        error: err => {
          this.error.set(err.error?.message || 'Could not create activity.');
          this.loading.set(false);
        },
      });
  }
}
