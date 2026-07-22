import { Component, OnInit, AfterViewChecked, ElementRef, ViewChild, signal } from '@angular/core';
import { DatePipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import * as L from 'leaflet';
import '../utils/leaflet-icon-fix';
import { ActivityService } from '../services/activity.service';
import { AuthService } from '../services/auth.service';
import { CommentService } from '../services/comment.service';
import { WeatherService, WeatherInfo } from '../services/weather.service';
import { ActivityDetail as ActivityDetailModel, Sport, SPORTS, Comment } from '../models/interfaces';

@Component({
  selector: 'app-activity-detail',
  imports: [DatePipe, DecimalPipe, TitleCasePipe, RouterLink, FormsModule],
  templateUrl: './activity-detail.html',
  styleUrl: './activity-detail.scss',
})
export class ActivityDetail implements OnInit, AfterViewChecked {
  activity = signal<ActivityDetailModel | null>(null);
  loading = signal(true);
  error = signal('');
  actionError = signal('');
  actionLoading = signal(false);

  comments = signal<Comment[]>([]);
  commentText = '';
  commentLoading = signal(false);
  commentError = signal('');

  weather = signal<WeatherInfo | null>(null);

  @ViewChild('mapEl') mapEl?: ElementRef<HTMLDivElement>;
  private map?: L.Map;
  private mapRenderedFor: string | null = null;

  private id = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private activityService: ActivityService,
    private commentService: CommentService,
    private weatherService: WeatherService,
    public auth: AuthService
  ) {}

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    this.load();
    this.loadComments();
  }

  ngAfterViewChecked() {
    const a = this.activity();
    if (a && a.lat != null && a.lng != null && this.mapEl && this.mapRenderedFor !== a._id) {
      this.map?.remove();
      this.map = L.map(this.mapEl.nativeElement).setView([a.lat, a.lng], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(this.map);
      L.marker([a.lat, a.lng]).addTo(this.map);
      this.mapRenderedFor = a._id;
    }
  }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.activityService.getActivity(this.id).subscribe({
      next: activity => {
        this.activity.set(activity);
        this.loading.set(false);
        if (activity.lat != null && activity.lng != null) {
          this.weatherService.getForecastFor(activity.lat, activity.lng, activity.dateTime).subscribe(w => {
            this.weather.set(w);
          });
        }
      },
      error: () => {
        this.error.set('Activity not found.');
        this.loading.set(false);
      },
    });
  }

  loadComments() {
    this.commentService.getComments(this.id).subscribe(comments => this.comments.set(comments));
  }

  submitComment() {
    if (!this.commentText.trim()) return;
    this.commentLoading.set(true);
    this.commentError.set('');
    this.commentService.addComment(this.id, { text: this.commentText.trim() }).subscribe({
      next: comment => {
        this.comments.set([...this.comments(), comment]);
        this.commentText = '';
        this.commentLoading.set(false);
      },
      error: err => {
        this.commentError.set(err.error?.message || 'Could not post comment.');
        this.commentLoading.set(false);
      },
    });
  }

  sportLabel(sport: Sport): string {
    return SPORTS.find(s => s.value === sport)?.label ?? sport;
  }

  sportIcon(sport: Sport): string {
    return SPORTS.find(s => s.value === sport)?.icon ?? '';
  }

  isCreator(): boolean {
    const a = this.activity();
    return !!a && a.creator._id === this.auth.currentUser()?.id;
  }

  hasJoined(): boolean {
    const a = this.activity();
    return !!a && a.participants.some(p => p.user._id === this.auth.currentUser()?.id);
  }

  isWaitlisted(): boolean {
    const a = this.activity();
    return !!a && a.waitlist.some(p => p.user._id === this.auth.currentUser()?.id);
  }

  isFull(): boolean {
    const a = this.activity();
    return !!a && !!a.maxParticipants && a.participants.length >= a.maxParticipants;
  }

  join() {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    this.actionLoading.set(true);
    this.actionError.set('');
    this.activityService.joinActivity(this.id).subscribe({
      next: () => {
        this.actionLoading.set(false);
        this.load();
      },
      error: err => {
        this.actionError.set(err.error?.message || 'Could not join this activity.');
        this.actionLoading.set(false);
      },
    });
  }

  leave() {
    this.actionLoading.set(true);
    this.actionError.set('');
    this.activityService.leaveActivity(this.id).subscribe({
      next: () => {
        this.actionLoading.set(false);
        this.load();
      },
      error: err => {
        this.actionError.set(err.error?.message || 'Could not leave this activity.');
        this.actionLoading.set(false);
      },
    });
  }
}
