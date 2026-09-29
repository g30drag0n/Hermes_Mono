import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-demo-tour',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './demo-tour.component.html',
  styleUrls: ['./demo-tour.component.css']
})
export class DemoTourComponent implements OnInit, OnDestroy {

  currentFrame = 0;
  isPlaying    = true;
  progress     = 0;

  readonly frames = [
    { label: 'Upload your supply chain data',      duration: 5200, module: 'Chart',   moduleClass: 'chart'   },
    { label: 'AI maps parts to commodities',      duration: 5200, module: 'Chart',   moduleClass: 'chart'   },
    { label: 'Disruption detected',               duration: 5200, module: 'Beacon',  moduleClass: 'beacon'  },
    { label: 'Alert received',                    duration: 5200, module: 'Beacon',  moduleClass: 'beacon'  },
    { label: 'Close the feedback loop',           duration: 5200, module: 'Polaris', moduleClass: 'polaris' },
    { label: 'Your operation\'s risk profile',    duration: 5200, module: 'Polaris', moduleClass: 'polaris' },
  ];

  private autoTimer: any;
  private progressTimer: any;
  private progressStart = 0;

  ngOnInit()    { this.play(); }
  ngOnDestroy() { this.clearTimers(); }

  play() {
    this.isPlaying    = true;
    this.progressStart = Date.now();
    this.clearTimers();

    this.progressTimer = setInterval(() => {
      const elapsed = Date.now() - this.progressStart;
      this.progress  = Math.min((elapsed / this.frames[this.currentFrame].duration) * 100, 100);
    }, 30);

    this.autoTimer = setTimeout(() => this.advance(), this.frames[this.currentFrame].duration);
  }

  pause() {
    this.isPlaying = false;
    this.clearTimers();
  }

  togglePlay() {
    this.isPlaying ? this.pause() : this.play();
  }

  advance() {
    this.goTo((this.currentFrame + 1) % this.frames.length);
  }

  prev() {
    this.goTo((this.currentFrame - 1 + this.frames.length) % this.frames.length);
  }

  goTo(i: number) {
    this.currentFrame = i;
    this.progress     = 0;
    if (this.isPlaying) this.play();
  }

  private clearTimers() {
    clearTimeout(this.autoTimer);
    clearInterval(this.progressTimer);
  }
}
