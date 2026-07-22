import { Component, OnInit, computed, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ActivityService } from '../services/activity.service';
import { AuthService } from '../services/auth.service';
import { haversineKm } from '../utils/geo';
import {
  ActivitySummary,
  Sport,
  SPORTS,
  Difficulty,
  DIFFICULTIES,
  Visibility,
  VISIBILITIES,
} from '../models/interfaces';

const DISTANCE_OPTIONS = [5, 20, 50, 100];

@Component({
  selector: 'app-activity-feed',
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './activity-feed.html',
  styleUrl: './activity-feed.scss',
})
export class ActivityFeed implements OnInit {
  sports = SPORTS;
  difficulties = DIFFICULTIES;
  visibilities = VISIBILITIES;
  distanceOptions = DISTANCE_OPTIONS;

  activities = signal<ActivitySummary[]>([]);
  loading = signal(true);
  error = signal('');
  filtersOpen = signal(false);

  sportFilter: Sport | '' = '';
  cityFilter = '';
  dateFilter = '';
  difficultyFilter: Difficulty | '' = '';
  timeOfDayFilter: 'morning' | 'afternoon' | 'evening' | '' = '';
  spacesAvailableFilter = false;
  freePaidFilter: 'free' | 'paid' | '' = '';
  visibilityFilter: Visibility | '' = '';

  myLocation = signal<{ lat: number; lng: number } | null>(null);
  maxDistanceKm = signal<number | null>(null);
  locating = signal(false);
  locationError = signal('');

  filteredActivities = computed(() => {
    const loc = this.myLocation();
    const maxDist = this.maxDistanceKm();
    const all = this.activities();
    if (!loc || !maxDist) return all;
    return all.filter(a => {
      if (a.lat == null || a.lng == null) return false;
      return haversineKm(loc.lat, loc.lng, a.lat, a.lng) <= maxDist;
    });
  });

  constructor(
    private activityService: ActivityService,
    public auth: AuthService
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.activityService
      .getActivities({
        sport: this.sportFilter || undefined,
        city: this.cityFilter || undefined,
        date: this.dateFilter || undefined,
        difficulty: this.difficultyFilter || undefined,
        timeOfDay: this.timeOfDayFilter || undefined,
        spacesAvailable: this.spacesAvailableFilter || undefined,
        freePaid: this.freePaidFilter || undefined,
        visibility: this.visibilityFilter || undefined,
      })
      .subscribe({
        next: activities => {
          this.activities.set(activities);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Could not load activities. Is the backend running?');
          this.loading.set(false);
        },
      });
  }

  toggleFilters() {
    this.filtersOpen.set(!this.filtersOpen());
  }

  useMyLocation() {
    if (!navigator.geolocation) {
      this.locationError.set('Location is not supported by this browser.');
      return;
    }
    this.locating.set(true);
    this.locationError.set('');
    navigator.geolocation.getCurrentPosition(
      pos => {
        this.myLocation.set({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        this.maxDistanceKm.set(this.maxDistanceKm() ?? 20);
        this.locating.set(false);
      },
      () => {
        this.locationError.set('Could not get your location.');
        this.locating.set(false);
      }
    );
  }

  clearLocation() {
    this.myLocation.set(null);
    this.maxDistanceKm.set(null);
  }

  sportIcon(sport: Sport): string {
    return this.sports.find(s => s.value === sport)?.icon ?? '';
  }

  sportLabel(sport: Sport): string {
    return this.sports.find(s => s.value === sport)?.label ?? sport;
  }

  actionFor(a: ActivitySummary): { text: string; state: string } {
    if (!this.auth.isLoggedIn() || a.creator._id === this.auth.currentUser()?.id) {
      return { text: 'View activity', state: 'view' };
    }
    if (a.joined) return { text: 'Joined ✓', state: 'joined' };
    if (a.waitlisted) return { text: 'On waitlist', state: 'waitlisted' };
    if (a.spotsLeft !== null && a.spotsLeft <= 0) return { text: 'Waitlist', state: 'waitlist' };
    return { text: 'Join', state: 'join' };
  }
}
